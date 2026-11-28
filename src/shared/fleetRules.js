export const HUB_IATA = 'ALA';

export const A321NEO_DESTINATIONS = ['SAW', 'DXB', 'JED'];
export const A321LR_DESTINATIONS = ['HND', 'CDG', 'STN'];
export const ALL_CORE_DESTINATIONS = [...A321NEO_DESTINATIONS, ...A321LR_DESTINATIONS];

/**
 * Normalizes an aircraft object or model string to 'A321neo', 'A321LR', or universal 'Boeing'.
 */
export function getAircraftVariant(aircraftOrModel) {
  const model =
    typeof aircraftOrModel === 'string'
      ? aircraftOrModel
      : aircraftOrModel?.model || '';
  const manufacturer =
    typeof aircraftOrModel === 'object' && aircraftOrModel
      ? aircraftOrModel.manufacturer || ''
      : '';

  if (/boeing/i.test(manufacturer) || /boeing|\b7[345678]7\b/i.test(model)) {
    return 'Boeing';
  }
  if (/321\s*lr/i.test(model)) return 'A321LR';
  if (/321\s*(?:-\d+)?\s*neo/i.test(model)) return 'A321neo';

  if (typeof aircraftOrModel === 'object' && aircraftOrModel) {
    const range = Number(aircraftOrModel.rangeKm || 0);
    if (range >= 10000) return 'Boeing';
    if (range >= 7000) return 'A321LR';
  }
  return 'A321neo';
}

export function isUniversalAircraft(aircraftOrModel) {
  return getAircraftVariant(aircraftOrModel) === 'Boeing';
}

export function getAllowedDestinationsForAircraft(aircraftOrModel) {
  const variant = getAircraftVariant(aircraftOrModel);
  if (variant === 'Boeing') return [...ALL_CORE_DESTINATIONS];
  if (variant === 'A321LR') return [...A321LR_DESTINATIONS];
  return [...A321NEO_DESTINATIONS];
}

export function getAllowedAirportsForAircraft(aircraftOrModel, airports = []) {
  if (isUniversalAircraft(aircraftOrModel)) {
    return [...(airports || [])];
  }
  const allowed = getAllowedDestinationsForAircraft(aircraftOrModel);
  return (airports || []).filter(
    (a) => a.iataCode === HUB_IATA || allowed.includes(a.iataCode)
  );
}

export function getValidDestinationsForOriginAndAircraft(originIata, aircraftOrModel, airports = []) {
  const o = (originIata || '').toUpperCase();

  if (isUniversalAircraft(aircraftOrModel)) {
    const matches = (airports || []).filter((a) => a.iataCode !== o);
    if (o !== HUB_IATA) {
      return matches.sort((a, b) => (a.iataCode === HUB_IATA ? -1 : b.iataCode === HUB_IATA ? 1 : 0));
    }
    return matches;
  }

  const allowed = getAllowedDestinationsForAircraft(aircraftOrModel);

  if (o === HUB_IATA) {
    return (airports || []).filter((a) => allowed.includes(a.iataCode));
  }
  if (allowed.includes(o)) {
    const matches = (airports || []).filter(
      (a) => a.iataCode !== o && (a.iataCode === HUB_IATA || allowed.includes(a.iataCode))
    );
    return matches.sort((a, b) => (a.iataCode === HUB_IATA ? -1 : b.iataCode === HUB_IATA ? 1 : 0));
  }
  return [];
}

export function getRequiredVariantForRoute(originIata, destIata) {
  const o = (originIata || '').toUpperCase();
  const d = (destIata || '').toUpperCase();
  if (!o || !d || o === d) return null;

  const nonHub = [o, d].filter((code) => code !== HUB_IATA);
  if (nonHub.length === 0) return null;

  if (nonHub.every((code) => A321NEO_DESTINATIONS.includes(code))) {
    return 'A321neo';
  }
  if (nonHub.every((code) => A321LR_DESTINATIONS.includes(code))) {
    return 'A321LR';
  }
  return 'Boeing';
}

export function getCompatibleDestinationsForOriginInRouteMode(originIata, airports = []) {
  const o = (originIata || '').toUpperCase();
  const matches = (airports || []).filter((a) => a.iataCode !== o);
  return matches.sort((a, b) => {
    if (o !== HUB_IATA) {
      if (a.iataCode === HUB_IATA) return -1;
      if (b.iataCode === HUB_IATA) return 1;
    }
    return 0;
  });
}

export function getCompatibleAircraftsForRoute(originIata, destIata, aircrafts = []) {
  const o = (originIata || '').toUpperCase();
  const d = (destIata || '').toUpperCase();
  if (!o || !d || o === d) return [];

  const compatible = (aircrafts || []).filter((ac) => validateFleetRouteAssignment(ac, o, d).valid);
  const req = getRequiredVariantForRoute(o, d);
  return compatible.sort((a, b) => {
    const aExact = getAircraftVariant(a) === req ? 0 : 1;
    const bExact = getAircraftVariant(b) === req ? 0 : 1;
    return aExact - bExact;
  });
}

export function validateFleetRouteAssignment(aircraftOrModel, originIata, destIata) {
  const o = (originIata || '').toUpperCase();
  const d = (destIata || '').toUpperCase();

  if (!o || !d || o === d) {
    return { valid: false, reason: 'Kalkış ve varış havalimanı aynı olamaz.' };
  }

  const acVariant = getAircraftVariant(aircraftOrModel);
  if (acVariant === 'Boeing') {
    return { valid: true, variant: 'Boeing' };
  }

  const req = getRequiredVariantForRoute(o, d);
  if (req !== acVariant) {
    if (acVariant === 'A321neo') {
      return {
        valid: false,
        reason:
          'Airbus A321neo yalnızca İstanbul Sabiha Gökçen (SAW), Dubai (DXB) ve Cidde (JED) destinasyonları için kullanılabilir.'
      };
    }
    return {
      valid: false,
      reason:
        'Airbus A321LR yalnızca Tokyo (HND), Paris (CDG) ve Londra (STN) destinasyonları için kullanılabilir.'
    };
  }

  return { valid: true, variant: acVariant };
}
