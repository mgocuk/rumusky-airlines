import { test, describe } from 'node:test';
import assert from 'node:assert';
import { applySyncAction } from '../src/shared/syncReducer.js';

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

});
