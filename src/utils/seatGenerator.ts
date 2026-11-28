import { CabinClass, Flight, FlightSeat } from '../types';

export function formatCabinClassName(cabin: CabinClass, lang: 'tr' | 'en' = 'tr'): string {
  switch (cabin) {
    case 'eco_economy':
      return lang === 'en' ? 'Eco Economy' : 'Eco Ekonomi';
    case 'premium_economy':
      return lang === 'en' ? 'Premium Economy' : 'Premium Ekonomi';
    case 'economy':
    default:
      return lang === 'en' ? 'Economy' : 'Ekonomi';
  }
}

export function getFlightPriceByCabin(flight: Flight, cabin: CabinClass): number {
  switch (cabin) {
    case 'eco_economy':
      return flight.priceEcoEconomy ?? Math.round((flight.priceEconomy || 0) * 0.78);
    case 'premium_economy':
      return flight.pricePremiumEconomy ?? Math.round((flight.priceEconomy || 0) * 1.48);
    case 'economy':
    default:
      return flight.priceEconomy ?? 0;
  }
}

export function getFlightSeatsByCabin(flight: Flight, cabin: CabinClass): number {
  switch (cabin) {
    case 'eco_economy':
      return flight.availableEcoEconomySeats ?? 0;
    case 'premium_economy':
      return flight.availablePremiumEconomySeats ?? 0;
    case 'economy':
    default:
      return flight.availableEconomySeats ?? 0;
  }
}

export function getCabinBaggageKg(cabin: CabinClass): number {
  switch (cabin) {
    case 'eco_economy':
      return 8;
    case 'premium_economy':
      return 30;
    case 'economy':
    default:
      return 20;
  }
}

export interface SeatLayoutConfig {
  premiumEconomyRows?: number;
  economyRows?: number;
  ecoEconomyRows?: number;
}

export function generateSeatsForFlight(
  flightId: string,
  config: SeatLayoutConfig = { premiumEconomyRows: 2, economyRows: 10, ecoEconomyRows: 24 },
  realBookedSeats: string[] = []
): FlightSeat[] {
  const premiumRows = Math.max(0, config.premiumEconomyRows ?? 2);
  const economyRows = Math.max(0, config.economyRows ?? 10);
  const ecoEconomyRows = Math.max(0, config.ecoEconomyRows ?? 24);
  const totalRows = premiumRows + economyRows + ecoEconomyRows || 36;

  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const seats: FlightSeat[] = [];
  const bookedSet = new Set(realBookedSeats.map((s) => s.trim().toUpperCase()));

  for (let row = 1; row <= totalRows; row++) {
    let cabinClass: CabinClass = 'eco_economy';
    if (row <= premiumRows) {
      cabinClass = 'premium_economy';
    } else if (row <= premiumRows + economyRows) {
      cabinClass = 'economy';
    }

    const isExit = row === 16 || row === 17;
    const isExtraLegroom = cabinClass === 'premium_economy' || isExit;

    letters.forEach((letter) => {
      const seatNumber = `${row}${letter}`;
      const isOccupied = bookedSet.has(seatNumber);

      let priceModifier = 0;
      if (cabinClass === 'premium_economy') {
        priceModifier = 450;
      } else if (isExit) {
        priceModifier = 250;
      } else if (cabinClass === 'economy') {
        priceModifier = 150;
      } else if (letter === 'A' || letter === 'F') {
        priceModifier = 100;
      }

      seats.push({
        id: `seat-${flightId}-${seatNumber}`,
        flightId,
        seatNumber,
        rowNumber: row,
        seatLetter: letter,
        cabinClass,
        isExtraLegroom,
        isExitRow: isExit,
        priceModifier,
        status: isOccupied ? 'booked' : 'available'
      });
    });
  }

  return seats;
}

export function calculateSeatSurcharge(
  seatNumber: string,
  passengerCabin: CabinClass,
  seatsList?: FlightSeat[]
): number {
  const cleanSeat = (seatNumber || '').trim().toUpperCase();
  if (!cleanSeat || cleanSeat === 'TBA' || cleanSeat === 'GİRİŞTE BELİRLENECEK') {
    return 0;
  }

  const matched = seatsList?.find((s) => s.seatNumber === cleanSeat);
  const rowNum = matched?.rowNumber ?? parseInt(cleanSeat, 10);
  const letter = matched?.seatLetter ?? cleanSeat.replace(/^\d+/, '');
  const isExit = matched?.isExitRow ?? (rowNum === 16 || rowNum === 17);
  const isPremiumRow = matched ? matched.cabinClass === 'premium_economy' : rowNum <= 2;

  if (passengerCabin === 'premium_economy') {
    return isExit ? 250 : 0;
  }

  if (passengerCabin === 'economy') {
    if (isPremiumRow) return 450;
    if (isExit) return 250;
    return 0;
  }

  // eco_economy: seat selection is paid
  if (isPremiumRow) return 450;
  if (isExit) return 250;
  if (letter === 'A' || letter === 'F') return 120;
  return 75;
}
