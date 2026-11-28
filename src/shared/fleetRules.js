export const HUB_IATA = 'ALA';

export const A321NEO_DESTINATIONS = ['SAW', 'DXB', 'JED'];
export const A321LR_DESTINATIONS = ['HND', 'CDG', 'STN'];

/**
 * Normalizes an aircraft object or model string to either 'A321neo' or 'A321LR'.
 */
export function getAircraftVariant(aircraftOrModel) {
  const model =
    typeof aircraftOrModel === 'string'
      ? aircraftOrModel
      : aircraftOrModel?.model || '';
  if (/321\s*lr/i.test(model)) return 'A321LR';
  if (/321\s*(?:-\d+)?\s*neo/i.test(model)) return 'A321neo';
  if (typeof aircraftOrModel === 'object' && aircraftOrModel && Number(aircraftOrModel.rangeKm) >= 7000) {
    return 'A321LR';
  }
  return 'A321neo';
}

export function getAllowedDestinationsForAircraft(aircraftOrModel) {
  return getAircraftVariant(aircraftOrModel) === 'A321LR'
    ? [...A321LR_DESTINATIONS]
    : [...A321NEO_DESTINATIONS];
}

export function getAllowedAirportsForAircraft(aircraftOrModel, airports = []) {
  const allowed = getAllowedDestinationsForAircraft(aircraftOrModel);
  return (airports || []).filter(
    (a) => a.iataCode === HUB_IATA || allowed.includes(a.iataCode)
  );
}

export function getValidDestinationsForOriginAndAircraft(originIata, aircraftOrModel, airports = []) {
  const allowed = getAllowedDestinationsForAircraft(aircraftOrModel);
  const o = (originIata || '').toUpperCase();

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
  return null;
}

export function getCompatibleDestinationsForOriginInRouteMode(originIata, airports = []) {
  const o = (originIata || '').toUpperCase();
  if (o === HUB_IATA) {
    return (airports || []).filter(
      (a) => A321NEO_DESTINATIONS.includes(a.iataCode) || A321LR_DESTINATIONS.includes(a.iataCode)
    );
  }
  if (A321NEO_DESTINATIONS.includes(o)) {
    const matches = (airports || []).filter(
      (a) => a.iataCode !== o && (a.iataCode === HUB_IATA || A321NEO_DESTINATIONS.includes(a.iataCode))
    );
    return matches.sort((a, b) => (a.iataCode === HUB_IATA ? -1 : b.iataCode === HUB_IATA ? 1 : 0));
  }
  if (A321LR_DESTINATIONS.includes(o)) {
    const matches = (airports || []).filter(
      (a) => a.iataCode !== o && (a.iataCode === HUB_IATA || A321LR_DESTINATIONS.includes(a.iataCode))
    );
    return matches.sort((a, b) => (a.iataCode === HUB_IATA ? -1 : b.iataCode === HUB_IATA ? 1 : 0));
  }
  return [];
}

export function getCompatibleAircraftsForRoute(originIata, destIata, aircrafts = []) {
  const req = getRequiredVariantForRoute(originIata, destIata);
  if (!req) return [];
  return (aircrafts || []).filter((ac) => getAircraftVariant(ac) === req);
}

export function validateFleetRouteAssignment(aircraftOrModel, originIata, destIata) {
  const o = (originIata || '').toUpperCase();
  const d = (destIata || '').toUpperCase();

  if (!o || !d || o === d) {
    return { valid: false, reason: 'Kalkış ve varış havalimanı aynı olamaz.' };
  }

  const req = getRequiredVariantForRoute(o, d);
  if (!req) {
    return {
      valid: false,
      reason:
        'Seçilen güzergâh yetkili uçuş ağı dışında veya farklı uçak gruplarını karıştırıyor (A321neo: SAW, DXB, JED • A321LR: HND, CDG, STN).'
    };
  }

  const acVariant = getAircraftVariant(aircraftOrModel);
  if (acVariant !== req) {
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
