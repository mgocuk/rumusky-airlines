/**
 * Pure state transition reducer shared by both the local Vite sync middleware
 * and Vercel Serverless Functions so local LAN and cloud deployments stay identical.
 */

import { validateFleetRouteAssignment } from './fleetRules.js';

export function restoreFlightsCapacity(flights, aircrafts) {
  if (!Array.isArray(flights)) return flights;
  const acList = Array.isArray(aircrafts) ? aircrafts : [];
  return flights.map((f) => {
    const ac = acList.find((a) => a.id === f.aircraftId);
    const cols = Array.isArray(ac?.seatsPerRow) && ac.seatsPerRow.length > 0 ? ac.seatsPerRow.length : 6;
    const premCap = ac?.premiumEconomyRows !== undefined ? ac.premiumEconomyRows * cols : 12;
    const econCap = ac?.economyRows !== undefined ? ac.economyRows * cols : 60;
    const ecoCap = ac?.ecoEconomyRows !== undefined ? ac.ecoEconomyRows * cols : 144;
    return {
      ...f,
      availablePremiumEconomySeats: premCap,
      availableEconomySeats: econCap,
      availableEcoEconomySeats: ecoCap
    };
  });
}

export function applySyncAction(currentStore, action) {
  const store = currentStore && typeof currentStore === 'object' ? { ...currentStore } : {};
  const { type, payload } = action || {};
  let mutated = true;

  switch (type) {
    case 'INIT_STATE': {
      const hasFlights = Array.isArray(store.flights) && store.flights.length > 0;
      const hasContent = Boolean(store.siteContent);
      const existingVer = Number(store.schemaVersion || 0);
      const incomingVer = Number(payload?.state?.schemaVersion || 0);
      if ((!hasFlights && !hasContent) || (payload?.force && incomingVer > existingVer)) {
        Object.assign(store, payload?.state || {});
      } else {
        mutated = false;
      }
      break;
    }

    case 'BOOKING_CREATED': {
      const { booking, tickets, updatedFlight } = payload || {};
      const existingBookings = Array.isArray(store.bookings) ? store.bookings : [];
      const isDuplicate = Boolean(booking && existingBookings.some((b) => b.id === booking.id));

      if (booking) {
        store.bookings = [booking, ...existingBookings.filter((b) => b.id !== booking.id)];
      }
      if (tickets && Array.isArray(tickets)) {
        const newIds = new Set(tickets.map((t) => t.id));
        store.tickets = [...tickets, ...(store.tickets || []).filter((t) => !newIds.has(t.id))];
      }
      if (booking && !isDuplicate && Array.isArray(store.flights)) {
        const paxCount = Array.isArray(booking.passengers) ? booking.passengers.length : 1;
        const cabin = booking.passengers?.[0]?.cabinClass || 'economy';
        store.flights = store.flights.map((f) => {
          if (f.id !== booking.flightId) return f;
          if (cabin === 'premium_economy') {
            return {
              ...f,
              availablePremiumEconomySeats: Math.max(0, (f.availablePremiumEconomySeats ?? 0) - paxCount)
            };
          }
          if (cabin === 'eco_economy') {
            return {
              ...f,
              availableEcoEconomySeats: Math.max(0, (f.availableEcoEconomySeats ?? 0) - paxCount)
            };
          }
          return {
            ...f,
            availableEconomySeats: Math.max(0, (f.availableEconomySeats ?? 0) - paxCount)
          };
        });
      } else if (updatedFlight && Array.isArray(store.flights)) {
        store.flights = store.flights.map((f) =>
          f.id === updatedFlight.id ? { ...f, ...updatedFlight } : f
        );
      }
      break;
    }

    case 'BOOKING_CANCELLED': {
      const { bookingId, updatedFlight } = payload || {};
      if (bookingId) {
        store.bookings = (store.bookings || []).map((b) =>
          b.id === bookingId ? { ...b, status: 'cancelled' } : b
        );
      }
      if (updatedFlight && Array.isArray(store.flights)) {
        store.flights = store.flights.map((f) =>
          f.id === updatedFlight.id ? { ...f, ...updatedFlight } : f
        );
      }
      break;
    }

    case 'BOOKING_APPROVED': {
      const { bookingId } = payload || {};
      if (bookingId) {
        store.bookings = (store.bookings || []).map((b) =>
          b.id === bookingId ? { ...b, status: 'confirmed' } : b
        );
      }
      break;
    }

    case 'BOOKINGS_APPROVED_ALL': {
      const ids = Array.isArray(payload?.bookingIds) ? new Set(payload.bookingIds) : null;
      store.bookings = (store.bookings || []).map((b) =>
        b.status === 'pending' && (!ids || ids.has(b.id)) ? { ...b, status: 'confirmed' } : b
      );
      break;
    }

    case 'BOOKINGS_CLEARED': {
      store.bookings = [];
      store.tickets = [];
      if (Array.isArray(store.flights)) {
        store.flights = restoreFlightsCapacity(store.flights, store.aircrafts);
      }
      break;
    }

    case 'CHECKIN_COMPLETED': {
      const { ticketId, seatNumber } = payload || {};
      if (ticketId) {
        store.tickets = (store.tickets || []).map((t) =>
          t.id === ticketId ? { ...t, status: 'checked_in', seatNumber: seatNumber || t.seatNumber } : t
        );
      }
      break;
    }

    case 'SITE_CONTENT_UPDATED': {
      store.siteContent = {
        ...(store.siteContent || {}),
        ...(payload || {})
      };
      break;
    }

    case 'FLIGHTS_UPDATED': {
      if (Array.isArray(payload?.flights)) {
        store.flights = payload.flights;
      }
      break;
    }

    case 'FLIGHT_ADDED': {
      const fl = payload?.flight;
      if (fl) {
        const matchedAc =
          (Array.isArray(store.aircrafts) ? store.aircrafts : []).find((a) => a.id === fl.aircraftId) ||
          { model: fl.aircraftModel };
        const check = validateFleetRouteAssignment(
          matchedAc,
          fl.originAirport?.iataCode,
          fl.destinationAirport?.iataCode
        );
        if (check.valid) {
          store.flights = [fl, ...(store.flights || []).filter((existing) => existing.id !== fl.id)];
        } else {
          mutated = false;
        }
      } else {
        mutated = false;
      }
      break;
    }

    case 'FLIGHT_CANCELLED': {
      const { flightId } = payload || {};
      if (flightId) {
        store.flights = (store.flights || []).map((f) =>
          f.id === flightId ? { ...f, bookingStatus: 'closed', operationalStatus: 'Cancelled' } : f
        );
      }
      break;
    }

    case 'AIRCRAFTS_UPDATED': {
      if (Array.isArray(payload?.aircrafts)) {
        store.aircrafts = payload.aircrafts;
      }
      break;
    }

    case 'AIRPORT_ADDED': {
      if (payload?.airport) {
        const existing = Array.isArray(store.airports) ? store.airports : [];
        store.airports = [...existing.filter((a) => a.id !== payload.airport.id), payload.airport];
      }
      break;
    }

    case 'AIRPORTS_UPDATED': {
      if (Array.isArray(payload?.airports)) {
        store.airports = payload.airports;
      }
      break;
    }

    case 'CAMPAIGNS_UPDATED': {
      if (Array.isArray(payload?.campaigns)) {
        store.campaigns = payload.campaigns;
      }
      break;
    }

    case 'DESTINATIONS_UPDATED': {
      if (Array.isArray(payload?.destinations)) {
        store.destinations = payload.destinations;
      }
      break;
    }

    case 'NEWS_UPDATED': {
      if (Array.isArray(payload?.news)) {
        store.news = payload.news;
      }
      break;
    }

    case 'INFO_PAGE_UPDATED': {
      if (payload?.page) {
        store.infoPages = (store.infoPages || []).map((p) =>
          p.id === payload.page.id ? { ...p, ...payload.page } : p
        );
      }
      break;
    }

    case 'ROLE_PERMISSIONS_UPDATED': {
      if (payload?.rolePermissions) {
        store.rolePermissions = payload.rolePermissions;
      }
      break;
    }

    case 'STAFF_USERS_UPDATED': {
      if (Array.isArray(payload?.staffUsers)) {
        store.staffUsers = payload.staffUsers;
      }
      break;
    }

    case 'RESET_ALL_DATA': {
      return {
        state: {
          bookings: [],
          tickets: []
        },
        mutated: true
      };
    }

    default:
      mutated = false;
      break;
  }

  return { state: store, mutated };
}
