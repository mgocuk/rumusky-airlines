import { Aircraft, Airport } from '../types';

export type FleetVariant = 'A321neo' | 'A321LR' | 'Boeing';

export const CURRENT_SCHEMA_VERSION: number;
export const HUB_IATA: string;
export const A321NEO_DESTINATIONS: string[];
export const A321LR_DESTINATIONS: string[];
export const ALL_CORE_DESTINATIONS: string[];

export function getAircraftVariant(
  aircraftOrModel?: Partial<Aircraft> | string | null
): FleetVariant;

export function isUniversalAircraft(
  aircraftOrModel?: Partial<Aircraft> | string | null
): boolean;

export function getAllowedDestinationsForAircraft(
  aircraftOrModel?: Partial<Aircraft> | string | null
): string[];

export function getAllowedAirportsForAircraft(
  aircraftOrModel?: Partial<Aircraft> | string | null,
  airports?: Airport[]
): Airport[];

export function getValidDestinationsForOriginAndAircraft(
  originIata: string,
  aircraftOrModel?: Partial<Aircraft> | string | null,
  airports?: Airport[]
): Airport[];

export function getRequiredVariantForRoute(
  originIata: string,
  destIata: string
): FleetVariant | null;

export function getCompatibleDestinationsForOriginInRouteMode(
  originIata: string,
  airports?: Airport[]
): Airport[];

export function getCompatibleAircraftsForRoute(
  originIata: string,
  destIata: string,
  aircrafts?: Aircraft[]
): Aircraft[];

export function validateFleetRouteAssignment(
  aircraftOrModel: Partial<Aircraft> | string | null | undefined,
  originIata?: string,
  destIata?: string
): { valid: boolean; reason?: string; variant?: FleetVariant };
