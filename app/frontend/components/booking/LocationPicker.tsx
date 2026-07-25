/**
 * Placeholder for future Google Maps location detection
 * (geolocation, marker drag, Places autocomplete, reverse geocoding).
 *
 * For now the booking form collects the address as plain text only.
 * Re-enable map picking here once a Google Maps API key is available.
 */

export type LocationValue = {
  latitude: number;
  longitude: number;
  formatted_address: string;
  full_address?: string;
};
