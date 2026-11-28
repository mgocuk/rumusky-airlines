import { Airport, Aircraft, Flight, Campaign, PopularDestination } from '../types';

export const INITIAL_AIRPORTS: Airport[] = [
  {
    id: 'apt-ala',
    iataCode: 'ALA',
    icaoCode: 'UAAA',
    name: 'Almatı Uluslararası Havalimanı',
    city: 'Almatı (Ana Hub)',
    cityEn: 'Almaty (Main Hub)',
    country: 'Kazakistan',
    countryEn: 'Kazakhstan',
    timezone: 'Asia/Almaty',
    terminalInfo: 'Uluslararası Ana Hub Terminali',
    isActive: true
  },
  {
    id: 'apt-saw',
    iataCode: 'SAW',
    icaoCode: 'LTFJ',
    name: 'Sabiha Gökçen Uluslararası Havalimanı',
    city: 'İstanbul Sabiha Gökçen',
    cityEn: 'Istanbul Sabiha Gokcen',
    country: 'Türkiye',
    countryEn: 'Turkey',
    timezone: 'Europe/Istanbul',
    terminalInfo: 'Dış Hatlar Terminali',
    isActive: true
  },
  {
    id: 'apt-cdg',
    iataCode: 'CDG',
    icaoCode: 'LFPG',
    name: 'Charles de Gaulle Havalimanı',
    city: 'Paris',
    cityEn: 'Paris',
    country: 'Fransa',
    countryEn: 'France',
    timezone: 'Europe/Paris',
    terminalInfo: 'Terminal 2E',
    isActive: true
  },
  {
    id: 'apt-stn',
    iataCode: 'STN',
    icaoCode: 'EGSS',
    name: 'London Stansted Airport',
    city: 'Londra Stansted',
    cityEn: 'London Stansted',
    country: 'Birleşik Krallık',
    countryEn: 'United Kingdom',
    timezone: 'Europe/London',
    terminalInfo: 'International Departures',
    isActive: true
  },
  {
    id: 'apt-dxb',
    iataCode: 'DXB',
    icaoCode: 'OMDB',
    name: 'Dubai International Airport',
    city: 'Dubai',
    cityEn: 'Dubai',
    country: 'Birleşik Arap Emirlikleri',
    countryEn: 'UAE',
    timezone: 'Asia/Dubai',
    terminalInfo: 'Terminal 1',
    isActive: true
  },
  {
    id: 'apt-jed',
    iataCode: 'JED',
    icaoCode: 'OEJN',
    name: 'Kral Abdülaziz Uluslararası Havalimanı',
    city: 'Cidde',
    cityEn: 'Jeddah',
    country: 'Suudi Arabistan',
    countryEn: 'Saudi Arabia',
    timezone: 'Asia/Riyadh',
    terminalInfo: 'Terminal 1',
    isActive: true
  },
  {
    id: 'apt-hnd',
    iataCode: 'HND',
    icaoCode: 'RJTT',
    name: 'Tokyo Haneda Airport',
    city: 'Tokyo',
    cityEn: 'Tokyo',
    country: 'Japonya',
    countryEn: 'Japan',
    timezone: 'Asia/Tokyo',
    terminalInfo: 'Terminal 3 (International)',
    isActive: true
  }
];

export const INITIAL_AIRCRAFTS: Aircraft[] = [
  {
    id: 'ac-1',
    model: 'Airbus A321neo',
    registrationNumber: 'TC-ALP',
    manufacturer: 'Airbus',
    aircraftType: 'Dar Gövde (Narrow-Body)',
    totalCapacity: 216,
    premiumEconomyRows: 2,
    economyRows: 10,
    ecoEconomyRows: 24,
    seatsPerRow: ['A', 'B', 'C', 'D', 'E', 'F'],
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
    cabinImageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1200&q=80',
    rangeKm: 6500,
    cruiseSpeedKmh: 870,
    wingspanM: 35.8,
    lengthM: 44.5,
    engineType: 'CFM LEAP-1A32 Yeni Nesil Sessiz TurboFan',
    features: [
      '3 Kabin Sınıfı (12 Premium Economy / 60 Economy / 144 Eco Economy)',
      '3–3 Tek Koridor Yalın Dar Gövde Yerleşimi',
      'Premium Economy 33–34 inç Geniş Diz Mesafesi',
      'USB-A & Type-C Hızlı Şarj Portları',
      'HEPA %99.97 Tıbbi Sınıf Hava Filtresi',
      'Mood LED Dinamik Kabin Aydınlatması'
    ],
    description:
      'SAW, DXB ve JED hatlarında haftada 6 gidiş-dönüş icra eden 216 koltuklu (12 Premium Economy, 60 Economy, 144 Eco Economy) yüksek verimli dar gövde uçağımız.',
    descriptionEn:
      'Our high-efficiency 216-seat narrow-body aircraft (12 Premium Economy, 60 Economy, 144 Eco Economy) operating 6 weekly round-trips on SAW, DXB & JED.',
    allowedDestinations: ['SAW', 'DXB', 'JED']
  },
  {
    id: 'ac-2',
    model: 'Airbus A321LR',
    registrationNumber: 'TC-ALA',
    manufacturer: 'Airbus',
    aircraftType: 'Dar Gövde (Narrow-Body • Long Range)',
    totalCapacity: 204,
    premiumEconomyRows: 2,
    economyRows: 9,
    ecoEconomyRows: 23,
    seatsPerRow: ['A', 'B', 'C', 'D', 'E', 'F'],
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1200&q=80',
    cabinImageUrl: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=1200&q=80',
    rangeKm: 7400,
    cruiseSpeedKmh: 876,
    wingspanM: 35.8,
    lengthM: 44.5,
    engineType: 'CFM LEAP-1A33 Long Range TurboFan + 3 İlave Yakıt Tankı',
    features: [
      '3 Kabin Sınıfı (12 Premium Economy / 54 Economy / 138 Eco Economy)',
      '7.400 km Uzun Menzil Kapasitesi',
      '33–34 inç Premium Economy & 31 inç Economy Diz Mesafesi',
      'Uydu Bağlantılı Wi-Fi & Kabin İçi Eğlence',
      'USB-C 60W Şarj & HEPA Hava Filtresi'
    ],
    description:
      'A321LR #1 — HND (×2) ve CDG (×1) uzun menzilli rotalarında haftada 3 gidiş-dönüş icra eden 204 koltuklu (12 Premium Economy, 54 Economy, 138 Eco Economy) uçağımız.',
    descriptionEn:
      'A321LR #1 — Long-range 204-seat aircraft (12 Premium Economy, 54 Economy, 138 Eco Economy) operating 3 weekly round-trips on HND (×2) & CDG (×1).',
    allowedDestinations: ['HND', 'CDG', 'STN']
  },
  {
    id: 'ac-3',
    model: 'Airbus A321LR',
    registrationNumber: 'TC-ALR',
    manufacturer: 'Airbus',
    aircraftType: 'Dar Gövde (Narrow-Body • Long Range)',
    totalCapacity: 204,
    premiumEconomyRows: 2,
    economyRows: 9,
    ecoEconomyRows: 23,
    seatsPerRow: ['A', 'B', 'C', 'D', 'E', 'F'],
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1520437358207-323b43b50729?auto=format&fit=crop&w=1200&q=80',
    cabinImageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1200&q=80',
    rangeKm: 7400,
    cruiseSpeedKmh: 876,
    wingspanM: 35.8,
    lengthM: 44.5,
    engineType: 'CFM LEAP-1A33 Long Range TurboFan + 3 İlave Yakıt Tankı',
    features: [
      '3 Kabin Sınıfı (12 Premium Economy / 54 Economy / 138 Eco Economy)',
      '7.400 km Uzun Menzil Kapasitesi',
      '33–34 inç Premium Economy & 31 inç Economy Diz Mesafesi',
      'Uydu Bağlantılı Wi-Fi & Kabin İçi Eğlence',
      'USB-C 60W Şarj & HEPA Hava Filtresi'
    ],
    description:
      'A321LR #2 — CDG (×1) ve STN (×2) Avrupa uzun menzil hatlarında haftada 3 gidiş-dönüş icra eden 204 koltuklu (12 Premium Economy, 54 Economy, 138 Eco Economy) uçağımız.',
    descriptionEn:
      'A321LR #2 — Long-range 204-seat aircraft (12 Premium Economy, 54 Economy, 138 Eco Economy) operating 3 weekly round-trips on CDG (×1) & STN (×2).',
    allowedDestinations: ['HND', 'CDG', 'STN']
  },
  {
    id: 'ac-4',
    model: 'Boeing 787-9 Dreamliner',
    registrationNumber: 'TC-ALB',
    manufacturer: 'Boeing',
    aircraftType: 'Uzun Menzil • Tüm Destinasyonlar',
    totalCapacity: 264,
    premiumEconomyRows: 4,
    economyRows: 12,
    ecoEconomyRows: 28,
    seatsPerRow: ['A', 'B', 'C', 'D', 'E', 'F'],
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80',
    cabinImageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
    rangeKm: 14140,
    cruiseSpeedKmh: 903,
    wingspanM: 60.1,
    lengthM: 62.8,
    engineType: 'GEnx-1B Ultra Uzun Menzil Sessiz TurboFan',
    features: [
      '3 Kabin Sınıfı (24 Premium Economy / 72 Economy / 168 Eco Economy)',
      '14.140 km Küresel Menzil — Tüm Destinasyonlara Uçuş Yetkisi',
      'Elektronik Karartmalı Geniş Panoramik Pencereler',
      'Uydu Bağlantılı Yüksek Hızlı Wi-Fi & Eğlence Sistemi',
      'USB-C 60W Hızlı Şarj & HEPA Hava Filtresi'
    ],
    description:
      'SAW, DXB, JED, HND, CDG ve STN dahil tüm destinasyonlara kısıtlama olmaksızın uçabilen 264 koltuklu (24 Premium Economy, 72 Economy, 168 Eco Economy) uzun menzilli Boeing uçağımız.',
    descriptionEn:
      'Our 264-seat Boeing 787-9 Dreamliner (24 Premium Economy, 72 Economy, 168 Eco Economy) authorized to operate across all destinations without restriction.',
    allowedDestinations: ['SAW', 'DXB', 'JED', 'HND', 'CDG', 'STN', 'ALL']
  }
];

// Helper to get relative future dates YYYY-MM-DD
export function getFutureDateString(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

/**
 * Ensures that all flight dates stay continuously synchronized with today/current time.
 * If any flight has expired in the past, it advances all schedules so the earliest
 * flight starts tomorrow at its scheduled hour, preserving real-world flight spacing.
 */
export function syncFlightsWithCurrentTime(flightsList: Flight[]): Flight[] {
  if (!flightsList || flightsList.length === 0) {
    return getInitialFlights();
  }

  const now = new Date();
  const todayDateStr = now.toISOString().split('T')[0];
  const nowMs = now.getTime();

  const hasExpiredFlights = flightsList.some((f) => {
    return new Date(f.departureTime).getTime() <= nowMs;
  });

  if (!hasExpiredFlights) {
    return flightsList;
  }

  let earliestDateStr = flightsList[0]?.departureTime?.split('T')[0] || todayDateStr;
  flightsList.forEach((f) => {
    const dStr = f.departureTime.split('T')[0];
    if (dStr < earliestDateStr) {
      earliestDateStr = dStr;
    }
  });

  const earliestTime = new Date(earliestDateStr).getTime();
  const targetDate = new Date(todayDateStr);
  targetDate.setDate(targetDate.getDate() + 1);
  const diffDays = Math.max(1, Math.ceil((targetDate.getTime() - earliestTime) / (1000 * 60 * 60 * 24)));

  return flightsList.map((f) => {
    const depTimePart = f.departureTime.split('T')[1] || '10:00:00';
    const arrTimePart = f.arrivalTime.split('T')[1] || '12:00:00';

    const depDate = new Date(f.departureTime.split('T')[0]);
    depDate.setDate(depDate.getDate() + diffDays);
    const newDepDateStr = depDate.toISOString().split('T')[0];

    const arrDate = new Date(f.arrivalTime.split('T')[0]);
    arrDate.setDate(arrDate.getDate() + diffDays);
    const newArrDateStr = arrDate.toISOString().split('T')[0];

    return {
      ...f,
      departureTime: `${newDepDateStr}T${depTimePart}`,
      arrivalTime: `${newArrDateStr}T${arrTimePart}`,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open'
    };
  });
}

export function getInitialFlights(): Flight[] {
  const d1 = getFutureDateString(1);
  const d2 = getFutureDateString(2);
  const d3 = getFutureDateString(3);
  const d4 = getFutureDateString(4);
  const d5 = getFutureDateString(5);
  const d6 = getFutureDateString(6);
  const d7 = getFutureDateString(7);

  const ala = INITIAL_AIRPORTS[0];
  const saw = INITIAL_AIRPORTS[1];
  const cdg = INITIAL_AIRPORTS[2];
  const stn = INITIAL_AIRPORTS[3];
  const dxb = INITIAL_AIRPORTS[4];
  const jed = INITIAL_AIRPORTS[5];
  const hnd = INITIAL_AIRPORTS[6];

  const neoSeats = { availableEcoEconomySeats: 144, availableEconomySeats: 60, availablePremiumEconomySeats: 12 };
  const lrSeats = { availableEcoEconomySeats: 138, availableEconomySeats: 54, availablePremiumEconomySeats: 12 };

  return [
    // 1. A321neo (TC-ALP, 216 seats): SAW x2 RT, DXB x2 RT, JED x2 RT = 6 RT (12 legs)
    {
      id: 'fl-1',
      flightNumber: 'ALP-101',
      routeId: 'rt-ala-saw',
      originAirport: ala,
      destinationAirport: saw,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d1}T08:30:00`,
      arrivalTime: `${d1}T11:50:00`,
      durationMinutes: 350,
      priceEcoEconomy: 2590,
      priceEconomy: 3290,
      pricePremiumEconomy: 4890,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-2',
      flightNumber: 'ALP-102',
      routeId: 'rt-saw-ala',
      originAirport: saw,
      destinationAirport: ala,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d1}T13:15:00`,
      arrivalTime: `${d1}T21:35:00`,
      durationMinutes: 320,
      priceEcoEconomy: 2590,
      priceEconomy: 3290,
      pricePremiumEconomy: 4890,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-3',
      flightNumber: 'ALP-103',
      routeId: 'rt-ala-saw',
      originAirport: ala,
      destinationAirport: saw,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d4}T08:30:00`,
      arrivalTime: `${d4}T11:50:00`,
      durationMinutes: 350,
      priceEcoEconomy: 2690,
      priceEconomy: 3390,
      pricePremiumEconomy: 4990,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-4',
      flightNumber: 'ALP-104',
      routeId: 'rt-saw-ala',
      originAirport: saw,
      destinationAirport: ala,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d4}T13:15:00`,
      arrivalTime: `${d4}T21:35:00`,
      durationMinutes: 320,
      priceEcoEconomy: 2690,
      priceEconomy: 3390,
      pricePremiumEconomy: 4990,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-5',
      flightNumber: 'ALP-201',
      routeId: 'rt-ala-dxb',
      originAirport: ala,
      destinationAirport: dxb,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d2}T09:00:00`,
      arrivalTime: `${d2}T12:20:00`,
      durationMinutes: 260,
      priceEcoEconomy: 2290,
      priceEconomy: 2890,
      pricePremiumEconomy: 4290,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-6',
      flightNumber: 'ALP-202',
      routeId: 'rt-dxb-ala',
      originAirport: dxb,
      destinationAirport: ala,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d2}T13:45:00`,
      arrivalTime: `${d2}T18:55:00`,
      durationMinutes: 250,
      priceEcoEconomy: 2290,
      priceEconomy: 2890,
      pricePremiumEconomy: 4290,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-7',
      flightNumber: 'ALP-203',
      routeId: 'rt-ala-dxb',
      originAirport: ala,
      destinationAirport: dxb,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d5}T09:00:00`,
      arrivalTime: `${d5}T12:20:00`,
      durationMinutes: 260,
      priceEcoEconomy: 2390,
      priceEconomy: 2990,
      pricePremiumEconomy: 4390,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-8',
      flightNumber: 'ALP-204',
      routeId: 'rt-dxb-ala',
      originAirport: dxb,
      destinationAirport: ala,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d5}T13:45:00`,
      arrivalTime: `${d5}T18:55:00`,
      durationMinutes: 250,
      priceEcoEconomy: 2390,
      priceEconomy: 2990,
      pricePremiumEconomy: 4390,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-9',
      flightNumber: 'ALP-301',
      routeId: 'rt-ala-jed',
      originAirport: ala,
      destinationAirport: jed,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d3}T07:30:00`,
      arrivalTime: `${d3}T10:50:00`,
      durationMinutes: 320,
      priceEcoEconomy: 2790,
      priceEconomy: 3490,
      pricePremiumEconomy: 5190,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-10',
      flightNumber: 'ALP-302',
      routeId: 'rt-jed-ala',
      originAirport: jed,
      destinationAirport: ala,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d3}T12:20:00`,
      arrivalTime: `${d3}T19:30:00`,
      durationMinutes: 310,
      priceEcoEconomy: 2790,
      priceEconomy: 3490,
      pricePremiumEconomy: 5190,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-11',
      flightNumber: 'ALP-303',
      routeId: 'rt-ala-jed',
      originAirport: ala,
      destinationAirport: jed,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d6}T07:30:00`,
      arrivalTime: `${d6}T10:50:00`,
      durationMinutes: 320,
      priceEcoEconomy: 2890,
      priceEconomy: 3590,
      pricePremiumEconomy: 5290,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },
    {
      id: 'fl-12',
      flightNumber: 'ALP-304',
      routeId: 'rt-jed-ala',
      originAirport: jed,
      destinationAirport: ala,
      aircraftId: 'ac-1',
      aircraftModel: 'Airbus A321neo',
      departureTime: `${d6}T12:20:00`,
      arrivalTime: `${d6}T19:30:00`,
      durationMinutes: 310,
      priceEcoEconomy: 2890,
      priceEconomy: 3590,
      pricePremiumEconomy: 5290,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...neoSeats
    },

    // 2. A321LR #1 (TC-ALA, 204 seats): HND x2 RT + CDG x1 RT = 3 RT (6 legs)
    {
      id: 'fl-13',
      flightNumber: 'ALP-401',
      routeId: 'rt-ala-hnd',
      originAirport: ala,
      destinationAirport: hnd,
      aircraftId: 'ac-2',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d1}T22:15:00`,
      arrivalTime: `${d2}T09:15:00`,
      durationMinutes: 420,
      priceEcoEconomy: 5190,
      priceEconomy: 6490,
      pricePremiumEconomy: 9690,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-14',
      flightNumber: 'ALP-402',
      routeId: 'rt-hnd-ala',
      originAirport: hnd,
      destinationAirport: ala,
      aircraftId: 'ac-2',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d2}T11:30:00`,
      arrivalTime: `${d2}T16:10:00`,
      durationMinutes: 460,
      priceEcoEconomy: 5190,
      priceEconomy: 6490,
      pricePremiumEconomy: 9690,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-15',
      flightNumber: 'ALP-403',
      routeId: 'rt-ala-hnd',
      originAirport: ala,
      destinationAirport: hnd,
      aircraftId: 'ac-2',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d5}T22:15:00`,
      arrivalTime: `${d6}T09:15:00`,
      durationMinutes: 420,
      priceEcoEconomy: 5290,
      priceEconomy: 6590,
      pricePremiumEconomy: 9790,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-16',
      flightNumber: 'ALP-404',
      routeId: 'rt-hnd-ala',
      originAirport: hnd,
      destinationAirport: ala,
      aircraftId: 'ac-2',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d6}T11:30:00`,
      arrivalTime: `${d6}T16:10:00`,
      durationMinutes: 460,
      priceEcoEconomy: 5290,
      priceEconomy: 6590,
      pricePremiumEconomy: 9790,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-17',
      flightNumber: 'ALP-501',
      routeId: 'rt-ala-cdg',
      originAirport: ala,
      destinationAirport: cdg,
      aircraftId: 'ac-2',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d3}T08:15:00`,
      arrivalTime: `${d3}T11:45:00`,
      durationMinutes: 450,
      priceEcoEconomy: 4590,
      priceEconomy: 5790,
      pricePremiumEconomy: 8690,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-18',
      flightNumber: 'ALP-502',
      routeId: 'rt-cdg-ala',
      originAirport: cdg,
      destinationAirport: ala,
      aircraftId: 'ac-2',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d3}T13:30:00`,
      arrivalTime: `${d3}T23:55:00`,
      durationMinutes: 415,
      priceEcoEconomy: 4590,
      priceEconomy: 5790,
      pricePremiumEconomy: 8690,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },

    // 3. A321LR #2 (TC-ALR, 204 seats): CDG x1 RT + STN x2 RT = 3 RT (6 legs)
    {
      id: 'fl-19',
      flightNumber: 'ALP-503',
      routeId: 'rt-ala-cdg',
      originAirport: ala,
      destinationAirport: cdg,
      aircraftId: 'ac-3',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d7}T08:15:00`,
      arrivalTime: `${d7}T11:45:00`,
      durationMinutes: 450,
      priceEcoEconomy: 4690,
      priceEconomy: 5890,
      pricePremiumEconomy: 8790,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-20',
      flightNumber: 'ALP-504',
      routeId: 'rt-cdg-ala',
      originAirport: cdg,
      destinationAirport: ala,
      aircraftId: 'ac-3',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d7}T13:30:00`,
      arrivalTime: `${d7}T23:55:00`,
      durationMinutes: 415,
      priceEcoEconomy: 4690,
      priceEconomy: 5890,
      pricePremiumEconomy: 8790,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-21',
      flightNumber: 'ALP-601',
      routeId: 'rt-ala-stn',
      originAirport: ala,
      destinationAirport: stn,
      aircraftId: 'ac-3',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d2}T07:45:00`,
      arrivalTime: `${d2}T10:35:00`,
      durationMinutes: 470,
      priceEcoEconomy: 4790,
      priceEconomy: 5990,
      pricePremiumEconomy: 8990,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-22',
      flightNumber: 'ALP-602',
      routeId: 'rt-stn-ala',
      originAirport: stn,
      destinationAirport: ala,
      aircraftId: 'ac-3',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d2}T12:15:00`,
      arrivalTime: `${d2}T23:45:00`,
      durationMinutes: 430,
      priceEcoEconomy: 4790,
      priceEconomy: 5990,
      pricePremiumEconomy: 8990,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-23',
      flightNumber: 'ALP-603',
      routeId: 'rt-ala-stn',
      originAirport: ala,
      destinationAirport: stn,
      aircraftId: 'ac-3',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d5}T07:45:00`,
      arrivalTime: `${d5}T10:35:00`,
      durationMinutes: 470,
      priceEcoEconomy: 4890,
      priceEconomy: 6090,
      pricePremiumEconomy: 9090,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    },
    {
      id: 'fl-24',
      flightNumber: 'ALP-604',
      routeId: 'rt-stn-ala',
      originAirport: stn,
      destinationAirport: ala,
      aircraftId: 'ac-3',
      aircraftModel: 'Airbus A321LR',
      departureTime: `${d5}T12:15:00`,
      arrivalTime: `${d5}T23:45:00`,
      durationMinutes: 430,
      priceEcoEconomy: 4890,
      priceEconomy: 6090,
      pricePremiumEconomy: 9090,
      baggageAllowanceKg: 20,
      operationalStatus: 'Scheduled',
      bookingStatus: 'open',
      ...lrSeats
    }
  ];
}

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'cmp-1',
    title: "Avrupa'ya Özel Fırsatlar!",
    titleEn: 'Special Deals to Europe!',
    subtitle: 'Paris (CDG) ve Londra Stansted (STN) hatlarında Eco Ekonomi, Ekonomi ve Premium Ekonomi fırsatlarını keşfedin.',
    subtitleEn: 'Explore Eco Economy, Economy & Premium Economy fares on Paris (CDG) and London Stansted (STN) routes.',
    imageUrl: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
    ctaLabel: 'Kampanyaları İncele →',
    ctaLabelEn: 'Explore Deals →',
    badgeText: '%30 İndirim',
    badgeTextEn: '30% Off',
    targetOrigin: 'ALA',
    targetDestination: 'CDG',
    discountPercentage: 30
  },
  {
    id: 'cmp-2',
    title: 'Uzak Doğu ve Körfez Hatları',
    titleEn: 'Far East & Gulf Routes',
    subtitle: 'Tokyo (HND), Dubai (DXB) ve Cidde (JED) seferlerinde 3 kabin sınıfıyla avantajlı uçuşlar şimdi satışta.',
    subtitleEn: 'Advantageous 3-cabin flights to Tokyo (HND), Dubai (DXB) and Jeddah (JED) are now on sale.',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
    ctaLabel: 'Hemen Keşfet →',
    ctaLabelEn: 'Discover Now →',
    badgeText: 'Özel Fiyatlar',
    badgeTextEn: 'Exclusive Fares',
    targetOrigin: 'ALA',
    targetDestination: 'HND',
    discountPercentage: 20
  }
];

export const INITIAL_DESTINATIONS: PopularDestination[] = [
  {
    id: 'dest-saw',
    city: 'İstanbul Sabiha Gökçen (SAW)',
    cityEn: 'Istanbul Sabiha Gokcen (SAW)',
    country: 'Türkiye',
    countryEn: 'Turkey',
    iataCode: 'SAW',
    imageUrl: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
    startingPrice: 2590,
    currency: '₺'
  },
  {
    id: 'dest-dxb',
    city: 'Dubai (DXB)',
    cityEn: 'Dubai (DXB)',
    country: 'Birleşik Arap Emirlikleri',
    countryEn: 'UAE',
    iataCode: 'DXB',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    startingPrice: 2290,
    currency: '₺'
  },
  {
    id: 'dest-jed',
    city: 'Cidde (JED)',
    cityEn: 'Jeddah (JED)',
    country: 'Suudi Arabistan',
    countryEn: 'Saudi Arabia',
    iataCode: 'JED',
    imageUrl: 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=800&q=80',
    startingPrice: 2790,
    currency: '₺'
  },
  {
    id: 'dest-cdg',
    city: 'Paris (CDG)',
    cityEn: 'Paris (CDG)',
    country: 'Fransa',
    countryEn: 'France',
    iataCode: 'CDG',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    startingPrice: 4590,
    currency: '₺'
  },
  {
    id: 'dest-stn',
    city: 'Londra Stansted (STN)',
    cityEn: 'London Stansted (STN)',
    country: 'Birleşik Krallık',
    countryEn: 'United Kingdom',
    iataCode: 'STN',
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
    startingPrice: 4790,
    currency: '₺'
  },
  {
    id: 'dest-hnd',
    city: 'Tokyo Haneda (HND)',
    cityEn: 'Tokyo Haneda (HND)',
    country: 'Japonya',
    countryEn: 'Japan',
    iataCode: 'HND',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
    startingPrice: 5190,
    currency: '₺'
  }
];
