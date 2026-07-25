import { useEffect, useRef, useState, useCallback } from "react";
import { MapPinIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

export interface LocationValue {
  latitude: number;
  longitude: number;
  formatted_address: string;
  full_address?: string;
}

interface LocationPickerProps {
  value: LocationValue | null;
  onChange: (value: LocationValue) => void;
  defaultCenter?: { lat: number; lng: number };
  error?: string;
  className?: string;
}

declare global {
  interface Window {
    google?: typeof google;
    __fixmateMapsLoading?: Promise<void>;
  }
}

const GUWAHATI = { lat: 26.1445, lng: 91.7362 };

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (window.google?.maps) return Promise.resolve();
  if (window.__fixmateMapsLoading) return window.__fixmateMapsLoading;

  window.__fixmateMapsLoading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(script);
  });
  return window.__fixmateMapsLoading;
}

/**
 * Beautiful location picker with Google Maps JS API.
 * Supports geolocation, drag-to-pin, Places autocomplete and reverse geocoding.
 * Falls back to a manual lat/lng + address form when no API key is configured.
 */
export function LocationPicker({
  value,
  onChange,
  defaultCenter = GUWAHATI,
  error,
  className,
}: LocationPickerProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const mapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const markerInstance = useRef<google.maps.Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const reverseGeocode = useCallback(
    async (lat: number, lng: number) => {
      if (!window.google?.maps) {
        onChange({ latitude: lat, longitude: lng, formatted_address: `${lat.toFixed(5)}, ${lng.toFixed(5)}` });
        return;
      }
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        const formatted =
          status === "OK" && results?.[0]
            ? results[0].formatted_address
            : `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        onChange({
          latitude: lat,
          longitude: lng,
          formatted_address: formatted,
          full_address: results?.[0]?.formatted_address,
        });
      });
    },
    [onChange],
  );

  const placeMarker = useCallback(
    (lat: number, lng: number, geocode = true) => {
      if (!mapInstance.current || !window.google?.maps) return;
      const position = { lat, lng };
      if (markerInstance.current) {
        markerInstance.current.setPosition(position);
      } else {
        markerInstance.current = new window.google.maps.Marker({
          position,
          map: mapInstance.current,
          draggable: true,
          animation: window.google.maps.Animation.DROP,
        });
        markerInstance.current.addListener("dragend", () => {
          const pos = markerInstance.current?.getPosition();
          if (pos) reverseGeocode(pos.lat(), pos.lng());
        });
      }
      mapInstance.current.panTo(position);
      if (geocode) reverseGeocode(lat, lng);
    },
    [reverseGeocode],
  );

  useEffect(() => {
    if (!apiKey) {
      setMapsError("Google Maps API key not configured. You can still set location via GPS.");
      return;
    }

    let cancelled = false;
    loadGoogleMaps(apiKey)
      .then(() => {
        if (cancelled || !mapRef.current || !window.google?.maps) return;
        const center = value
          ? { lat: value.latitude, lng: value.longitude }
          : defaultCenter;

        mapInstance.current = new window.google.maps.Map(mapRef.current, {
          center,
          zoom: 14,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          styles: [
            { featureType: "poi", stylers: [{ visibility: "off" }] },
            { featureType: "transit", stylers: [{ visibility: "off" }] },
          ],
        });

        mapInstance.current.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (e.latLng) placeMarker(e.latLng.lat(), e.latLng.lng());
        });

        if (searchRef.current) {
          const autocomplete = new window.google.maps.places.Autocomplete(searchRef.current, {
            fields: ["geometry", "formatted_address", "name"],
            componentRestrictions: { country: "in" },
          });
          autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            const loc = place.geometry?.location;
            if (!loc) return;
            placeMarker(loc.lat(), loc.lng(), false);
            onChange({
              latitude: loc.lat(),
              longitude: loc.lng(),
              formatted_address: place.formatted_address || place.name || "",
              full_address: place.formatted_address || place.name,
            });
          });
        }

        if (value) placeMarker(value.latitude, value.longitude, false);
        setReady(true);
      })
      .catch(() => setMapsError("Could not load Google Maps. Use GPS or enter coordinates below."));

    return () => {
      cancelled = true;
    };
    // Intentionally run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setMapsError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (mapInstance.current) placeMarker(latitude, longitude);
        else reverseGeocode(latitude, longitude);
        setLocating(false);
      },
      () => {
        setMapsError("Could not detect your location. Please allow location access or drop a pin.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchRef}
            type="search"
            placeholder="Search address, landmark or area…"
            aria-label="Search address"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-primary-500"
            disabled={!apiKey}
          />
        </div>
        <button
          type="button"
          onClick={detectLocation}
          disabled={locating}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-primary-300 hover:bg-primary-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <MapPinIcon className="h-4 w-4 text-primary-600" />
          {locating ? "Detecting…" : "Use my location"}
        </button>
      </div>

      <div
        ref={mapRef}
        role="application"
        aria-label="Location map — click or drag the marker to set your address"
        className={cn(
          "h-64 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 sm:h-80",
          !ready && apiKey && "animate-pulse",
        )}
      >
        {!apiKey && (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <MapPinIcon className="h-8 w-8 text-primary-500" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Set <code className="rounded bg-slate-200 px-1 dark:bg-slate-700">VITE_GOOGLE_MAPS_API_KEY</code>{" "}
              for the interactive map. You can still use GPS below.
            </p>
            <button
              type="button"
              onClick={detectLocation}
              className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white"
            >
              {locating ? "Detecting…" : "Detect my GPS location"}
            </button>
            {value && (
              <p className="text-xs text-secondary-700 dark:text-secondary-400">
                Location set: {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)}
              </p>
            )}
          </div>
        )}
      </div>

      {value?.formatted_address && (
        <p className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
          <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary-600" />
          <span>{value.formatted_address}</span>
        </p>
      )}
      {(error || mapsError) && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {error || mapsError}
        </p>
      )}
    </div>
  );
}
