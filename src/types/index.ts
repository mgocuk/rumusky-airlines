export type Language = 'tr' | 'en';

export type UserRole = 
  | 'super_admin' 
  | 'flight_manager' 
  | 'booking_manager' 
  | 'content_manager' 
  | 'customer';

export type PermissionKey = 
  | 'manage_flights' 
  | 'manage_airports' 
  | 'manage_aircraft' 
  | 'manage_bookings' 
  | 'manage_cms' 
  | 'manage_news' 
  | 'manage_settings' 
  | 'manage_roles';

export interface User {
  id: string;
  name: string;
  surname: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  phone?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
  content: string;
  contentEn: string;
  imageUrl: string;
  category: 'Duyuru' | 'Kampanya' | 'Operasyon' | 'Basın' | 'Filo' | 'Hat Açılışı' | 'Sürdürülebilirlik' | string;
  publishedAt: string;
  isActive: boolean;
}

export interface BenefitItem {
  id: string;
  title: string;
  titleEn: string;
  desc: string;
  descEn: string;
  icon: string;
}

export interface InfoPageSection {
  heading: string;
  headingEn: string;
  body: string;
  bodyEn: string;
}

export interface InfoPage {
  id: string;
  slug: string;
  category: 'rumusky' | 'travel_info' | 'help_support' | 'legal';
  menuLabel: string;
  menuLabelEn: string;
  title: string;
  titleEn: string;
  badge?: string;
  badgeEn?: string;
  summary: string;
  summaryEn: string;
  content: string;
  contentEn: string;
  contactEmail?: string;
  contactPhone?: string;
  lastUpdated?: string;
  sections?: InfoPageSection[];
}

export interface FooterConfig {
  desc: string;
  descEn: string;
  safetyBadge: string;
  safetyBadgeEn: string;
  col1Title: string;
  col1TitleEn: string;
  col2Title: string;
  col2TitleEn: string;
  col3Title: string;
  col3TitleEn: string;
  copyright: string;
  copyrightEn: string;
}

export interface NavbarConfig {
  companyName: string;
  companySubtitle: string;
  customLogoUrl?: string;
  navSearchFlights: string;
  navSearchFlightsEn: string;
  navMyBookings: string;
  navMyBookingsEn: string;
  navCheckin: string;
  navCheckinEn: string;
  navNews: string;
  navNewsEn: string;
  navTravelInfo: string;
  navTravelInfoEn: string;
  navAbout: string;
  navAboutEn: string;
  navAdminButtonText?: string;
  navAdminButtonTextEn?: string;
}

export interface TicketDesignConfig {
  badgeTitle: string;
  badgeTitleEn: string;
  subTitle: string;
  subTitleEn: string;
  universityName: string;
  universityLogoUrl: string;
  airlineLogoUrl: string;
  commemorativeNote: string;
  commemorativeNoteEn: string;
  themeStyle: 'navy_gold' | 'modern_blue' | 'emerald' | 'burgundy';
}

export interface SiteContentConfig {
  companyName: string;
  companySubtitle: string;
  customLogoUrl?: string;
  navbar: NavbarConfig;
  ticketDesign?: TicketDesignConfig;
  heroBackgroundUrl: string;
  heroOverlayOpacity?: number; // 0-100, default 25-30%
  searchCardOpacity?: number; // 10-100, default 70%
  searchCardBlur?: number; // 0-30 px, default 12px
  heroBadgeText: string;
  heroBadgeTextEn: string;
  heroTitle: string;
  heroTitleEn: string;
  heroSubtitle: string;
  heroSubtitleEn: string;
  benefits: BenefitItem[];
  announcementBanner: {
    enabled: boolean;
    text: string;
    textEn: string;
    badge: string;
  };
  footerDesc: string;
  footerDescEn: string;
  footer: FooterConfig;
}

export interface Airport {
  id: string;
  iataCode: string;
  icaoCode: string;
  name: string;
  city: string;
  cityEn: string;
  country: string;
  countryEn: string;
  timezone: string;
  terminalInfo?: string;
  isActive: boolean;
}

export type CabinClass = 'eco_economy' | 'economy' | 'premium_economy';

export interface Aircraft {
  id: string;
  model: string;
  registrationNumber: string;
  manufacturer: string;
  aircraftType?: string; // e.g. 'Dar Gövde (Narrow-Body)'
  totalCapacity: number;
  premiumEconomyRows: number;
  economyRows: number;
  ecoEconomyRows: number;
  seatsPerRow: string[]; // e.g. ['A', 'B', 'C', 'D', 'E', 'F']
  isActive: boolean;
  imageUrl?: string;
  cabinImageUrl?: string;
  rangeKm?: number;
  cruiseSpeedKmh?: number;
  wingspanM?: number;
  lengthM?: number;
  engineType?: string;
  features?: string[];
  description?: string;
  descriptionEn?: string;
  allowedDestinations?: string[];
}

export interface FlightSeat {
  id: string;
  flightId: string;
  seatNumber: string; // e.g. "12A"
  rowNumber: number;
  seatLetter: string;
  cabinClass: CabinClass;
  isExtraLegroom: boolean;
  isExitRow: boolean;
  priceModifier: number; // e.g. +250 TL for exit row
  status: 'available' | 'held' | 'booked' | 'blocked';
  heldBySessionId?: string;
  heldUntil?: number; // timestamp ms
}

export interface Route {
  id: string;
  originAirportId: string;
  destinationAirportId: string;
  distanceKm: number;
  estimatedDurationMinutes: number;
  isActive: boolean;
}

export type OperationalStatus = 'Scheduled' | 'Boarding' | 'Departed' | 'In Air' | 'Landed' | 'Delayed' | 'Cancelled';
export type BookingStatus = 'open' | 'closed';

export interface Flight {
  id: string;
  flightNumber: string; // e.g. "ALP-101"
  routeId: string;
  originAirport: Airport;
  destinationAirport: Airport;
  aircraftId: string;
  aircraftModel: string;
  departureTime: string; // ISO string
  arrivalTime: string;   // ISO string
  durationMinutes: number;
  priceEcoEconomy: number;
  priceEconomy: number;
  pricePremiumEconomy: number;
  baggageAllowanceKg: number;
  operationalStatus: OperationalStatus;
  bookingStatus: BookingStatus;
  availableEcoEconomySeats: number;
  availableEconomySeats: number;
  availablePremiumEconomySeats: number;
}

export type PassengerType = 'adult' | 'child' | 'infant';

export interface Passenger {
  id: string;
  firstName: string;
  lastName: string;
  gender: 'M' | 'F';
  dateOfBirth: string;
  passengerType: PassengerType;
  nationality: string;
  idOrPassportNo: string;
  selectedSeat?: string;
  cabinClass: CabinClass;
}

export type BookingState = 'pending' | 'confirmed' | 'cancelled' | 'expired';

export interface ExtraService {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  price: number;
  icon: string;
}

export interface SystemSettings {
  announcement: string;
  taxRate: number;
  currency: string;
  seatHoldMinutes: number;
}

export interface Booking {
  id: string;
  pnr: string; // e.g. "RMK78F"
  flightId: string;
  returnFlightId?: string;
  passengers: Passenger[];
  contactEmail: string;
  contactPhone: string;
  totalAmount: number;
  currency: string;
  status: BookingState;
  createdAt: string;
  expiresAt: string;
  paymentDetails?: Payment;
  selectedServices?: string[];
}

export interface Ticket {
  id: string;
  ticketNumber: string; // e.g. "235-9012849102"
  bookingId: string;
  pnr: string;
  passenger: Passenger;
  flight: Flight;
  seatNumber: string;
  cabinClass: CabinClass;
  baggageKg: number;
  qrCodeData: string;
  status: 'issued' | 'checked_in' | 'cancelled';
  issuedAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  transactionRef: string;
  cardLastFour: string;
  cardBrand: string;
  amount: number;
  currency: string;
  status: 'successful' | 'failed';
  errorMessage?: string;
  paidAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  imageUrl: string;
  ctaLabel: string;
  ctaLabelEn: string;
  badgeText: string;
  badgeTextEn: string;
  targetOrigin: string;
  targetDestination: string;
  discountPercentage?: number;
}

export interface PopularDestination {
  id: string;
  city: string;
  cityEn: string;
  country: string;
  countryEn: string;
  iataCode: string;
  imageUrl: string;
  startingPrice: number;
  currency: string;
}

export interface SearchQuery {
  tripType: 'one-way' | 'round-trip';
  originIata: string;
  destinationIata: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  cabinClass: CabinClass;
}
