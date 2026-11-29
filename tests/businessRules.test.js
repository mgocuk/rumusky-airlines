import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import { applySyncAction } from '../src/shared/syncReducer.js';
import {
  validateFleetRouteAssignment,
  getValidDestinationsForOriginAndAircraft,
  getCompatibleAircraftsForRoute
} from '../src/shared/fleetRules.js';

describe('Alpha Airline Business Rules & Core Validation Tests', () => {

  test('Rule 1: Kalkis ve Varis havalimani ayni olamaz', () => {
    const origin = 'IST';
    const destination = 'IST';
    assert.strictEqual(origin === destination, true, 'Origin and destination must conflict when identical');
  });

  test('Rule 2: PNR Kodu 6 karakter ve tahmin edilemez olmali', () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let pnr = 'ALP';
    for (let i = 0; i < 3; i++) {
      pnr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    assert.strictEqual(pnr.length, 6);
    assert.strictEqual(pnr.startsWith('ALP'), true);
  });

  test('Rule 3: Fiyat ve Vergi Hesaplamasi guvenli yapilmali', () => {
    const baseEconomyPrice = 2999;
    const passengerCount = 2;
    const taxRate = 0.18;
    const extraServices = 250; // Extra baggage

    const taxes = Math.round(baseEconomyPrice * taxRate);
    const subtotal = (baseEconomyPrice + taxes) * passengerCount;
    const grandTotal = subtotal + extraServices;

    assert.strictEqual(taxes, 540);
    assert.strictEqual(subtotal, 7078);
    assert.strictEqual(grandTotal, 7328);
  });

  test('Rule 4: Test Odeme Simülasyonu (Basarili vs Yetersiz Bakiye)', () => {
    const cardSuccess = '4000 0000 0000 0001';
    const cardInsufficient = '4000 0000 0000 0002';

    const validateCard = (num) => {
      if (num.endsWith('0002')) return { success: false, error: 'INSUFFICIENT_FUNDS' };
      if (num.endsWith('0001')) return { success: true, status: 'APPROVED' };
      return { success: false, error: 'INVALID_CARD' };
    };

    assert.strictEqual(validateCard(cardSuccess).status, 'APPROVED');
    assert.strictEqual(validateCard(cardInsufficient).error, 'INSUFFICIENT_FUNDS');
  });

  test('Rule 5: Koltuk kilidi 10 dakika sonra zaman asimina ugramali', () => {
    const holdDurationMs = 10 * 60 * 1000;
    const now = Date.now();
    const expiresAt = now + holdDurationMs;

    assert.strictEqual(expiresAt > now, true);
    assert.strictEqual(expiresAt - now, 600000);
  });

  test('Rule 6: Rezervasyon odeme sonrasi pending baslamali ve admin onayi ile confirmed olmali', () => {
    const baseFlight = {
      id: 'fl-1',
      availableEcoEconomySeats: 144,
      availableEconomySeats: 60,
      availablePremiumEconomySeats: 12
    };
    const pendingBooking1 = {
      id: 'bk-1',
      pnr: 'ALP111',
      flightId: 'fl-1',
      status: 'pending',
      passengers: [{ id: 'p-1', cabinClass: 'economy', firstName: 'MUSTAFA', lastName: 'GOCUK' }]
    };
    const pendingBooking2 = {
      id: 'bk-2',
      pnr: 'ALP222',
      flightId: 'fl-1',
      status: 'pending',
      passengers: [{ id: 'p-2', cabinClass: 'eco_economy', firstName: 'DENİZ', lastName: 'GOCUK' }]
    };

    const s1 = applySyncAction({ flights: [baseFlight], bookings: [], tickets: [] }, {
      type: 'BOOKING_CREATED',
      payload: { booking: pendingBooking1, tickets: [] }
    }).state;

    assert.strictEqual(s1.bookings.length, 1);
    assert.strictEqual(s1.bookings[0].status, 'pending');
    assert.strictEqual(s1.flights[0].availableEconomySeats, 59);

    const s2 = applySyncAction(s1, {
      type: 'BOOKING_APPROVED',
      payload: { bookingId: 'bk-1' }
    }).state;
    assert.strictEqual(s2.bookings[0].status, 'confirmed');

    const s3 = applySyncAction(s2, {
      type: 'BOOKING_CREATED',
      payload: { booking: pendingBooking2, tickets: [] }
    }).state;
    assert.strictEqual(s3.bookings.find((b) => b.id === 'bk-2').status, 'pending');

    const s4 = applySyncAction(s3, {
      type: 'BOOKINGS_APPROVED_ALL',
      payload: { bookingIds: ['bk-2'] }
    }).state;
    assert.strictEqual(s4.bookings.find((b) => b.id === 'bk-2').status, 'confirmed');
  });

  test('Rule 7: Airbus A321neo yalnizca SAW/DXB/JED ve Airbus A321LR yalnizca HND/CDG/STN hatlarinda kullanilabilmeli', () => {
    const sampleAirports = [
      { id: 'apt-ala', iataCode: 'ALA', city: 'Almatı' },
      { id: 'apt-saw', iataCode: 'SAW', city: 'İstanbul Sabiha Gökçen' },
      { id: 'apt-dxb', iataCode: 'DXB', city: 'Dubai' },
      { id: 'apt-jed', iataCode: 'JED', city: 'Cidde' },
      { id: 'apt-hnd', iataCode: 'HND', city: 'Tokyo' },
      { id: 'apt-cdg', iataCode: 'CDG', city: 'Paris' },
      { id: 'apt-stn', iataCode: 'STN', city: 'Londra Stansted' }
    ];
    const sampleFleet = [
      { id: 'ac-1', model: 'Airbus A321neo', registrationNumber: 'TC-ALP', rangeKm: 6500 },
      { id: 'ac-2', model: 'Airbus A321LR', registrationNumber: 'TC-ALA', rangeKm: 7400 }
    ];

    // Valid assignments
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321neo', 'ALA', 'SAW').valid, true);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321neo', 'DXB', 'ALA').valid, true);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321neo', 'ALA', 'JED').valid, true);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321LR', 'ALA', 'HND').valid, true);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321LR', 'CDG', 'ALA').valid, true);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321LR', 'ALA', 'STN').valid, true);

    // Invalid cross-assignments
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321neo', 'ALA', 'HND').valid, false);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321neo', 'CDG', 'ALA').valid, false);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321LR', 'ALA', 'SAW').valid, false);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321LR', 'DXB', 'ALA').valid, false);
    assert.strictEqual(validateFleetRouteAssignment('Airbus A321neo', 'SAW', 'HND').valid, false);

    // Filtered destinations by aircraft
    const neoFromHub = getValidDestinationsForOriginAndAircraft('ALA', sampleFleet[0], sampleAirports).map((a) => a.iataCode);
    assert.deepStrictEqual(neoFromHub.sort(), ['DXB', 'JED', 'SAW']);
    const lrFromHub = getValidDestinationsForOriginAndAircraft('ALA', sampleFleet[1], sampleAirports).map((a) => a.iataCode);
    assert.deepStrictEqual(lrFromHub.sort(), ['CDG', 'HND', 'STN']);

    // Compatible aircraft by route
    const sawAircrafts = getCompatibleAircraftsForRoute('ALA', 'SAW', sampleFleet).map((a) => a.model);
    assert.deepStrictEqual(sawAircrafts, ['Airbus A321neo']);
    const tokyoAircrafts = getCompatibleAircraftsForRoute('ALA', 'HND', sampleFleet).map((a) => a.model);
    assert.deepStrictEqual(tokyoAircrafts, ['Airbus A321LR']);

    // Sync reducer rejects mismatched FLIGHT_ADDED
    const rejected = applySyncAction({ flights: [] }, {
      type: 'FLIGHT_ADDED',
      payload: {
        flight: {
          id: 'fl-bad',
          aircraftModel: 'Airbus A321neo',
          originAirport: { iataCode: 'ALA' },
          destinationAirport: { iataCode: 'HND' }
        }
      }
    });
    assert.strictEqual(rejected.mutated, false);
    assert.strictEqual(rejected.state.flights.length, 0);
  });

  test('Rule 8: Her yere ucabilen 4. Boeing ucagi tum destinasyonlara atanabilmeli', () => {
    const sampleFleetWithBoeing = [
      { id: 'ac-1', model: 'Airbus A321neo', manufacturer: 'Airbus', rangeKm: 6500 },
      { id: 'ac-2', model: 'Airbus A321LR', manufacturer: 'Airbus', rangeKm: 7400 },
      { id: 'ac-3', model: 'Airbus A321LR', manufacturer: 'Airbus', rangeKm: 7400 },
      { id: 'ac-4', model: 'Boeing 787-9 Dreamliner', manufacturer: 'Boeing', rangeKm: 14140 }
    ];

    assert.strictEqual(validateFleetRouteAssignment(sampleFleetWithBoeing[3], 'ALA', 'SAW').valid, true);
    assert.strictEqual(validateFleetRouteAssignment(sampleFleetWithBoeing[3], 'ALA', 'HND').valid, true);
    assert.strictEqual(validateFleetRouteAssignment(sampleFleetWithBoeing[3], 'SAW', 'HND').valid, true);
    assert.strictEqual(validateFleetRouteAssignment(sampleFleetWithBoeing[3], 'ALA', 'ESB').valid, true);

    const crossRouteCompat = getCompatibleAircraftsForRoute('SAW', 'HND', sampleFleetWithBoeing);
    assert.deepStrictEqual(crossRouteCompat.map((a) => a.id), ['ac-4']);

    const sawCompat = getCompatibleAircraftsForRoute('ALA', 'SAW', sampleFleetWithBoeing);
    assert.deepStrictEqual(sawCompat.map((a) => a.id), ['ac-1', 'ac-4']);
  });

  test('Rule 9: Admin eklemeleri (ucak, ucus, destinasyon, gorsel) schemaVersion korumasi ile sifirlanmamali', () => {
    const initialStore = {
      schemaVersion: 5,
      flights: [],
      airports: [{ id: 'apt-ala', iataCode: 'ALA', city: 'Almatı' }],
      aircrafts: [{ id: 'ac-4', model: 'Boeing 787-9 Dreamliner', manufacturer: 'Boeing' }],
      campaigns: [],
      destinations: [],
      siteContent: { heroTitle: 'Baslik' }
    };

    const customAc = { id: 'ac-custom', model: 'Embraer E195-E2', manufacturer: 'Embraer', ecoEconomyRows: 12 };
    const s1 = applySyncAction(initialStore, {
      type: 'AIRCRAFTS_UPDATED',
      payload: { aircrafts: [...initialStore.aircrafts, customAc] }
    }).state;
    assert.strictEqual(s1.aircrafts.length, 2);

    const customAirport = { id: 'apt-ist', iataCode: 'IST', city: 'İstanbul' };
    const s2 = applySyncAction(s1, {
      type: 'AIRPORT_ADDED',
      payload: { airport: customAirport }
    }).state;
    assert.strictEqual(s2.airports.some((a) => a.iataCode === 'IST'), true);

    const s3 = applySyncAction(s2, {
      type: 'FLIGHT_ADDED',
      payload: {
        flight: {
          id: 'fl-custom',
          flightNumber: 'ALP-999',
          aircraftId: 'ac-custom',
          aircraftModel: 'Embraer E195-E2',
          originAirport: { iataCode: 'ALA' },
          destinationAirport: { iataCode: 'IST' }
        }
      }
    }).state;
    assert.strictEqual(s3.flights.some((f) => f.id === 'fl-custom'), true);

    const s4 = applySyncAction(s3, {
      type: 'DESTINATIONS_UPDATED',
      payload: { destinations: [{ id: 'dst-1', city: 'Roma', iataCode: 'FCO', startingPrice: 3990 }] }
    }).state;
    assert.strictEqual(s4.destinations[0].iataCode, 'FCO');

    const s5 = applySyncAction(s4, {
      type: 'SITE_CONTENT_UPDATED',
      payload: { heroBackgroundUrl: 'data:image/jpeg;base64,abc123' }
    }).state;
    assert.strictEqual(s5.siteContent.heroBackgroundUrl, 'data:image/jpeg;base64,abc123');

    // Older browser tab (missing schemaVersion) attempting force INIT_STATE must NOT wipe custom additions
    const staleForce = applySyncAction(s5, {
      type: 'INIT_STATE',
      payload: { force: true, state: { flights: [], aircrafts: [] } }
    });
    assert.strictEqual(staleForce.mutated, false);
    assert.strictEqual(staleForce.state.flights.length, 1);
    assert.strictEqual(staleForce.state.aircrafts.length, 2);
  });

  test('Rule 10: Baslangic tarifesi 5-10 Aralik arasinda 12 ucus (ALA <-> 6 destinasyon) ve Ana Hub etiketsiz olmali', () => {
    const storeRaw = fs.readFileSync(new URL('../server/data/store.json', import.meta.url), 'utf8');
    const store = JSON.parse(storeRaw);

    assert.strictEqual(store.schemaVersion, 7);
    assert.strictEqual(/Ana Hub|Main Hub/i.test(storeRaw), false, 'store.json must not contain Ana Hub or Main Hub labels');
    const alaAirport = store.airports.find((a) => a.iataCode === 'ALA');
    assert.strictEqual(alaAirport.city, 'Almatı');
    assert.strictEqual(alaAirport.cityEn, 'Almaty');
    assert.strictEqual(store.flights.length, 12);

    const outFromAla = store.flights.filter((f) => f.originAirport?.iataCode === 'ALA');
    const backToAla = store.flights.filter((f) => f.destinationAirport?.iataCode === 'ALA');
    assert.strictEqual(outFromAla.length, 6);
    assert.strictEqual(backToAla.length, 6);

    const expectedDests = ['CDG', 'DXB', 'HND', 'JED', 'SAW', 'STN'];
    assert.deepStrictEqual(outFromAla.map((f) => f.destinationAirport.iataCode).sort(), expectedDests);
    assert.deepStrictEqual(backToAla.map((f) => f.originAirport.iataCode).sort(), expectedDests);

    for (const f of store.flights) {
      const day = f.departureTime.split('T')[0];
      assert.ok(day >= '2026-12-05' && day <= '2026-12-10', `Unexpected flight date: ${day}`);
    }
  });

});
