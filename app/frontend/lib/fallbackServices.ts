import type { Service } from "@/types";

/**
 * Static fallback when the services API (or Postgres) is unreachable.
 * Keeps the public site looking intentional instead of empty.
 * Keep in sync with db/seeds.rb.
 */
export const FALLBACK_SERVICES: Service[] = [
  {
    id: -1,
    name: "Electrician",
    slug: "electrician",
    description:
      "Certified electricians for every job — from a loose switch to complete new wiring.",
    icon: "bolt",
    examples: [
      "Fan installation",
      "Switch repair",
      "Wiring",
      "MCB",
      "Light fitting",
      "Power issue",
      "New electrical work",
    ],
    position: 1,
    active: true,
  },
  {
    id: -2,
    name: "WiFi & Internet Repair",
    slug: "wifi-internet-repair",
    description: "Fast fixes for routers, dead zones and slow connections — home or office.",
    icon: "wifi",
    examples: [
      "Router setup",
      "Internet not working",
      "WiFi slow",
      "Router replacement",
      "LAN wiring",
      "Office WiFi",
      "Mesh setup",
    ],
    position: 2,
    active: true,
  },
];
