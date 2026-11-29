import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import {
  Language,
  Airport,
  Aircraft,
  Flight,
  Booking,
  Ticket,
  Passenger,
  SearchQuery,
  User,
  UserRole,
  PermissionKey,
  OperationalStatus,
  SiteContentConfig,
  NewsItem,
  Campaign,
  PopularDestination,
  InfoPage
} from '../types';
import { INITIAL_AIRPORTS, INITIAL_AIRCRAFTS, getInitialFlights, syncFlightsWithCurrentTime, INITIAL_CAMPAIGNS, INITIAL_DESTINATIONS } from '../data/seedData';
import { INITIAL_SITE_CONTENT, INITIAL_NEWS, DEFAULT_ROLE_PERMISSIONS, INITIAL_STAFF_USERS, INITIAL_INFO_PAGES } from '../data/seedContent';
import { translations } from '../utils/translations';
import { calculateSeatSurcharge, getCabinBaggageKg, getFlightPriceByCabin } from '../utils/seatGenerator';
import { useToast } from '../components/common/Toast';
import { realtimeSync, SyncAction } from '../services/realtimeSync';
import { CURRENT_SCHEMA_VERSION, validateFleetRouteAssignment } from '../shared/fleetRules';
import {
  AUTH_SESSION_VERSION,
  StaffSessionUser,
  authenticateStaffCredentials,
  hashStaffPassword
} from '../utils/auth';

export type AppView = 
  | 'home' 
  | 'results' 
  | 'passengers' 
  | 'seats' 
  | 'checkout' 
  | 'confirmation' 
  | 'manage' 
  | 'account' 
  | 'checkin'
  | 'news'
  | 'admin'
  | 'ticket_view';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['tr']) => string;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  airports: Airport[];
  aircrafts: Aircraft[];
  flights: Flight[];
  bookings: Booking[];
  tickets: Ticket[];
  campaigns: Campaign[];
  destinations: PopularDestination[];
  siteContent: SiteContentConfig;
  updateSiteContent: (content: Partial<SiteContentConfig>) => void;
  news: NewsItem[];
  addNewsItem: (item: Omit<NewsItem, 'id' | 'publishedAt'>) => void;
  updateNewsItem: (id: string, item: Partial<NewsItem>) => void;
  deleteNewsItem: (id: string) => void;
  selectedNewsArticle: NewsItem | null;
  setSelectedNewsArticle: (item: NewsItem | null) => void;
  // Info Pages & Footer Modals
  infoPages: InfoPage[];
  updateInfoPage: (id: string, updated: Partial<InfoPage>) => void;
  selectedInfoPage: InfoPage | null;
  setSelectedInfoPage: (page: InfoPage | null) => void;
  openInfoPageBySlug: (slug: string) => void;
  // Aircraft & Fleet Management
  addAircraft: (aircraft: Omit<Aircraft, 'id'>) => void;
  updateAircraft: (id: string, updated: Partial<Aircraft>) => void;
  deleteAircraft: (id: string) => void;
  toggleAircraftActive: (id: string) => void;
  // Role & Permissions (RBAC)
  rolePermissions: Record<UserRole, PermissionKey[]>;
  updateRolePermissions: (role: UserRole, perms: PermissionKey[]) => void;
  hasPermission: (perm: PermissionKey) => boolean;
  staffUsers: User[];
  addStaffUser: (user: Omit<User, 'id'> & { password?: string }) => void;
  updateUserRole: (userId: string, newRole: UserRole) => void;
  deleteStaffUser: (userId: string) => void;
  switchActiveStaffRole: (role: UserRole) => void;
  // Dynamic Campaigns & Destinations
  updateCampaign: (id: string, updated: Partial<Campaign>) => void;
  updateDestination: (id: string, updated: Partial<PopularDestination>) => void;
  addDestination: (dest: Omit<PopularDestination, 'id'>) => void;
  deleteDestination: (id: string) => void;
  saveCampaignsAndDestinationsToLive: () => void;
  // Booking Flow
  searchQuery: SearchQuery | null;
  selectedFlight: Flight | null;
  passengers: Passenger[];
  contactEmail: string;
  contactPhone: string;
  selectedSeats: Record<string, string>;
  currentBooking: Booking | null;
  setCurrentBooking: (booking: Booking | null) => void;
  activeUser: User | null;
  isAdmin: boolean;
  toggleAdminMode: () => void;
  setSearchQuery: (query: SearchQuery) => void;
  selectFlightForBooking: (flight: Flight) => void;
  setPassengerDetails: (passengers: Passenger[], email: string, phone: string) => void;
  assignSeat: (passengerId: string, seatNumber: string) => void;
  completePayment: (cardInfo: { cardLastFour: string; cardBrand: string }, extraServicesTotal?: number) => Booking;
  findBooking: (pnr: string, surname: string) => Booking | null;
  getTicketsForBooking: (bookingId: string) => Ticket[];
  // Multi-User Realtime Sync & Share
  connectedClientsCount: number;
  isRealtimeConnected: boolean;
  isCloudStorageConfigured: boolean;
  shareModalOpen: boolean;
  setShareModalOpen: (open: boolean) => void;
  refreshServerSync: () => Promise<void>;
  // Modals & Enhanced Features
  flightDetailsModal: Flight | null;
  setFlightDetailsModal: (flight: Flight | null) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  loginStaff: (email: string, password?: string) => { success: boolean; message?: string };
  loginUser: (email: string, name: string) => void;
  logoutUser: () => void;
  checkinFlight: (pnr: string, surname: string) => Ticket | null;
  // Admin actions
  addAirport: (airport: Omit<Airport, 'id'>) => void;
  deleteAirport: (airportId: string) => void;
  addFlight: (
    flight: Omit<
      Flight,
      'id' | 'availableEcoEconomySeats' | 'availableEconomySeats' | 'availablePremiumEconomySeats'
    >
  ) => void;
  updateFlightStatus: (flightId: string, status: OperationalStatus) => void;
  cancelFlight: (flightId: string) => void;
  deleteFlight: (flightId: string) => void;
  clearAllFlights: () => void;
  cancelBooking: (bookingId: string) => void;
  approveBooking: (bookingId: string) => void;
  approveAllPendingBookings: () => void;
  clearAllBookings: () => void;
  syncAllFlights: () => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  LANGUAGE: 'rumusky_lang',
  FLIGHTS: 'rumusky_flights',
  BOOKINGS: 'rumusky_bookings',
  TICKETS: 'rumusky_tickets',
  AIRPORTS: 'rumusky_airports',
  AIRCRAFTS: 'rumusky_aircrafts',
  CAMPAIGNS: 'rumusky_campaigns',
  DESTINATIONS: 'rumusky_destinations',
  SITE_CONTENT: 'rumusky_site_content',
  NEWS: 'rumusky_news',
  INFO_PAGES: 'rumusky_info_pages',
  ROLE_PERMISSIONS: 'rumusky_role_permissions',
  STAFF_USERS: 'rumusky_staff_users',
  USER: 'rumusky_user'
};

const DATA_SCHEMA_VERSION = 'alpha-v6-dec5-10-12flights';
const SCHEMA_VERSION_KEY = 'alpha_schema_version';

function safeSetLocalStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`[Storage] Could not save ${key} (quota or privacy mode):`, err);
  }
}

function cleanHubText(val?: string): string {
  return (val || '')
    .replace(/\s*\((?:Ana Hub|Main Hub)\)/gi, '')
    .replace(/Uluslararası Ana Hub Terminali/gi, 'Uluslararası Terminal')
    .replace(/Ana Hub Terminali/gi, 'Uluslararası Terminal')
    .replace(/Main Hub Terminal/gi, 'International Terminal')
    .trim();
}

function sanitizeAirport(a: Airport): Airport {
  return {
    ...a,
    city: cleanHubText(a.city),
    cityEn: cleanHubText(a.cityEn),
    terminalInfo: a.terminalInfo ? cleanHubText(a.terminalInfo) : a.terminalInfo
  };
}

function sanitizeFlight(f: Flight): Flight {
  return {
    ...f,
    originAirport: f.originAirport ? sanitizeAirport(f.originAirport) : f.originAirport,
    destinationAirport: f.destinationAirport ? sanitizeAirport(f.destinationAirport) : f.destinationAirport
  };
}

function sanitizeInfoPage(p: InfoPage): InfoPage {
  return {
    ...p,
    content: cleanHubText(p.content),
    contentEn: cleanHubText(p.contentEn)
  };
}

function ensureLatestSchemaCache() {
  try {
    if (localStorage.getItem(SCHEMA_VERSION_KEY) !== DATA_SCHEMA_VERSION) {
      [
        STORAGE_KEYS.AIRPORTS,
        STORAGE_KEYS.AIRCRAFTS,
        STORAGE_KEYS.FLIGHTS,
        STORAGE_KEYS.CAMPAIGNS,
        STORAGE_KEYS.DESTINATIONS,
        STORAGE_KEYS.SITE_CONTENT,
        STORAGE_KEYS.NEWS,
        STORAGE_KEYS.INFO_PAGES
      ].forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(SCHEMA_VERSION_KEY, DATA_SCHEMA_VERSION);
    }
  } catch {
    // ignore storage errors
  }
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  ensureLatestSchemaCache();

  // Language
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language) || 'tr';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    safeSetLocalStorage(STORAGE_KEYS.LANGUAGE, lang);
  };

  const t = (key: keyof typeof translations['tr']): string => {
    const dict = translations[language] || translations.tr;
    return (dict as any)[key] || (translations.tr as any)[key] || key;
  };

  // View state
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedNewsArticle, setSelectedNewsArticle] = useState<NewsItem | null>(null);

  // Persistence State (strictly respects admin additions; legacy cleanup handled once by DATA_SCHEMA_VERSION)
  const [airports, setAirports] = useState<Airport[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AIRPORTS);
    if (saved) {
      try {
        const parsed: Airport[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(sanitizeAirport);
      } catch {
        // fallback
      }
    }
    return INITIAL_AIRPORTS;
  });

  const [aircrafts, setAircrafts] = useState<Aircraft[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AIRCRAFTS);
    if (saved) {
      try {
        const parsed: Aircraft[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // fallback
      }
    }
    return INITIAL_AIRCRAFTS;
  });

  const [flights, setFlights] = useState<Flight[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FLIGHTS);
    if (saved) {
      try {
        const parsed: Flight[] = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.map(sanitizeFlight);
      } catch {
        // fallback
      }
    }
    return getInitialFlights();
  });

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CAMPAIGNS);
    return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
  });

  const [destinations, setDestinations] = useState<PopularDestination[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DESTINATIONS);
    return saved ? JSON.parse(saved) : INITIAL_DESTINATIONS;
  });

  const normalizeLegacyBrand = (raw: SiteContentConfig): SiteContentConfig => {
    const isLegacyName = !raw.companyName || raw.companyName.toUpperCase() === 'RUMUSKY';
    const isLegacyLogo = !raw.customLogoUrl || raw.customLogoUrl.includes('rumusky-brand-logo');
    const cleanText = (val?: string, fallback?: string) => {
      if (!val || /RUMUSKY/i.test(val)) return fallback || '';
      return val;
    };
    return {
      ...INITIAL_SITE_CONTENT,
      ...raw,
      companyName: isLegacyName ? INITIAL_SITE_CONTENT.companyName : raw.companyName,
      companySubtitle:
        !raw.companySubtitle || raw.companySubtitle.toUpperCase() === 'AIRLINES'
          ? INITIAL_SITE_CONTENT.companySubtitle
          : raw.companySubtitle,
      customLogoUrl: isLegacyLogo ? INITIAL_SITE_CONTENT.customLogoUrl : raw.customLogoUrl,
      heroBadgeText: cleanText(raw.heroBadgeText, INITIAL_SITE_CONTENT.heroBadgeText),
      heroBadgeTextEn: cleanText(raw.heroBadgeTextEn, INITIAL_SITE_CONTENT.heroBadgeTextEn),
      heroTitle: cleanText(raw.heroTitle, INITIAL_SITE_CONTENT.heroTitle),
      heroTitleEn: cleanText(raw.heroTitleEn, INITIAL_SITE_CONTENT.heroTitleEn),
      footerDesc: cleanText(raw.footerDesc, INITIAL_SITE_CONTENT.footerDesc),
      footerDescEn: cleanText(raw.footerDescEn, INITIAL_SITE_CONTENT.footerDescEn),
      navbar: {
        ...INITIAL_SITE_CONTENT.navbar,
        ...(raw.navbar || {}),
        companyName:
          !raw.navbar?.companyName || raw.navbar.companyName.toUpperCase() === 'RUMUSKY'
            ? INITIAL_SITE_CONTENT.companyName
            : raw.navbar.companyName,
        customLogoUrl:
          !raw.navbar?.customLogoUrl || raw.navbar.customLogoUrl.includes('rumusky-brand-logo')
            ? INITIAL_SITE_CONTENT.customLogoUrl
            : raw.navbar.customLogoUrl,
        navAbout: cleanText(raw.navbar?.navAbout, INITIAL_SITE_CONTENT.navbar.navAbout),
        navAboutEn: cleanText(raw.navbar?.navAboutEn, INITIAL_SITE_CONTENT.navbar.navAboutEn)
      },
      footer: {
        ...INITIAL_SITE_CONTENT.footer,
        ...(raw.footer || {}),
        desc: cleanText(raw.footer?.desc, INITIAL_SITE_CONTENT.footer.desc),
        descEn: cleanText(raw.footer?.descEn, INITIAL_SITE_CONTENT.footer.descEn),
        col1Title: cleanText(raw.footer?.col1Title, INITIAL_SITE_CONTENT.footer.col1Title),
        col1TitleEn: cleanText(raw.footer?.col1TitleEn, INITIAL_SITE_CONTENT.footer.col1TitleEn),
        copyright: cleanText(raw.footer?.copyright, INITIAL_SITE_CONTENT.footer.copyright),
        copyrightEn: cleanText(raw.footer?.copyrightEn, INITIAL_SITE_CONTENT.footer.copyrightEn)
      }
    };
  };

  const [siteContent, setSiteContent] = useState<SiteContentConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SITE_CONTENT);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.heroBackgroundUrl && parsed.heroBackgroundUrl.includes('photo-1542296332')) {
          parsed.heroBackgroundUrl = INITIAL_SITE_CONTENT.heroBackgroundUrl;
        }
        return normalizeLegacyBrand(parsed);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_SITE_CONTENT;
  });

  const [news, setNews] = useState<NewsItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NEWS);
    return saved ? JSON.parse(saved) : INITIAL_NEWS;
  });

  const [infoPages, setInfoPages] = useState<InfoPage[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.INFO_PAGES);
    if (saved) {
      try {
        const parsed: InfoPage[] = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.map(sanitizeInfoPage);
      } catch {
        // fallback
      }
    }
    return INITIAL_INFO_PAGES;
  });

  const [selectedInfoPage, setSelectedInfoPage] = useState<InfoPage | null>(null);

  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, PermissionKey[]>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROLE_PERMISSIONS);
    return saved ? JSON.parse(saved) : DEFAULT_ROLE_PERMISSIONS;
  });

  const [staffUsers, setStaffUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STAFF_USERS);
    return saved ? JSON.parse(saved) : INITIAL_STAFF_USERS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    return saved ? JSON.parse(saved) : [];
  });

  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TICKETS);
    return saved ? JSON.parse(saved) : [];
  });

  // Booking Flow State
  const [searchQuery, setSearchQueryState] = useState<SearchQuery | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<Record<string, string>>({});
  const [currentBooking, setCurrentBooking] = useState<Booking | null>(null);

  // Modals
  const [flightDetailsModal, setFlightDetailsModal] = useState<Flight | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Auth rate-limiting state for staff login
  const [failedLoginAttempts, setFailedLoginAttempts] = useState(0);
  const [loginLockedUntil, setLoginLockedUntil] = useState<number>(0);

  // User & Admin Mode
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [activeUser, setActiveUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          parsed.role &&
          parsed.role !== 'customer' &&
          parsed.isExplicitLogin === true &&
          parsed.authVersion === AUTH_SESSION_VERSION
        ) {
          return parsed;
        }
      } catch (e) {
        // ignore
      }
    }
    localStorage.removeItem(STORAGE_KEYS.USER);
    return null;
  });

  // Ensure admin mode or admin view can never remain active without an authenticated staff session
  useEffect(() => {
    if (!activeUser || activeUser.role === 'customer') {
      if (isAdmin) setIsAdmin(false);
      if (activeView === 'admin') setActiveView('home');
    }
  }, [activeUser, isAdmin, activeView]);

  // Keep active booking view synchronized when admin approves or cancels
  useEffect(() => {
    if (!currentBooking) return;
    const latest = bookings.find((b) => b.id === currentBooking.id);
    if (latest && latest.status !== currentBooking.status) {
      setCurrentBooking(latest);
    }
  }, [bookings, currentBooking]);

  const { showToast } = useToast();
  const activeUserRef = useRef<User | null>(activeUser);
  activeUserRef.current = activeUser;
  const aircraftsRef = useRef<Aircraft[]>(aircrafts);
  aircraftsRef.current = aircrafts;
  const bookingsRef = useRef<Booking[]>(bookings);
  bookingsRef.current = bookings;
  const hasHydratedRef = useRef<boolean>(false);

  // Multi-user & Share state
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [connectedClientsCount, setConnectedClientsCount] = useState(realtimeSync.getConnectedClientsCount());
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(realtimeSync.getIsConnected());
  const [isCloudStorageConfigured, setIsCloudStorageConfigured] = useState(realtimeSync.getIsStorageConfigured());

  const restoreFlightSeatCapacities = (flightsList: Flight[], aircraftsList: Aircraft[]): Flight[] => {
    return flightsList.map((f) => {
      const ac = aircraftsList.find((a) => a.id === f.aircraftId);
      const cols = ac?.seatsPerRow?.length || 6;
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
  };

  const applyServerState = (serverState: Record<string, any>, notifyNewBookings = false) => {
    if (!serverState || Object.keys(serverState).length === 0) return;

    const serverSchemaVer = Number(serverState.schemaVersion || 0);
    const needsSchemaUpgrade = serverSchemaVer < CURRENT_SCHEMA_VERSION;

    const hasLegacyFlights =
      needsSchemaUpgrade &&
      Array.isArray(serverState.flights) &&
      serverState.flights.some(
        (f: any) =>
          f.priceEcoEconomy === undefined ||
          f.pricePremiumEconomy === undefined ||
          ['LHR', 'FCO', 'JFK', 'IST'].includes(f.originAirport?.iataCode) ||
          ['LHR', 'FCO', 'JFK', 'IST'].includes(f.destinationAirport?.iataCode)
      );

    const hasLegacyAirports =
      needsSchemaUpgrade &&
      Array.isArray(serverState.airports) &&
      serverState.airports.some((a: Airport) => ['LHR', 'FCO', 'JFK', 'IST'].includes(a.iataCode));

    const hasLegacyFleet =
      needsSchemaUpgrade &&
      Array.isArray(serverState.aircrafts) &&
      (serverState.aircrafts.some(
        (ac: any) =>
          ac.ecoEconomyRows === undefined ||
          ac.premiumEconomyRows === undefined ||
          /737-800/i.test(ac.model || '')
      ) ||
        !serverState.aircrafts.some(
          (ac: any) => /Boeing/i.test(ac.manufacturer || '') && ac.ecoEconomyRows !== undefined
        ));

    const freshFlights = getInitialFlights();
    const needsFlightReset = serverSchemaVer < 6 || hasLegacyFlights;
    const rawResolvedFlights = needsFlightReset
      ? freshFlights
      : Array.isArray(serverState.flights)
      ? serverState.flights
      : freshFlights;
    const resolvedFlights = rawResolvedFlights.map(sanitizeFlight);

    if (needsFlightReset || needsSchemaUpgrade || Array.isArray(serverState.flights)) {
      setFlights(resolvedFlights);
    }
    if (Array.isArray(serverState.bookings)) {
      if (notifyNewBookings && hasHydratedRef.current) {
        const existingIds = new Set(bookingsRef.current.map((b) => b.id));
        const newlyAdded = serverState.bookings.filter((b: Booking) => !existingIds.has(b.id));
        const isStaffActive = Boolean(activeUserRef.current && activeUserRef.current.role !== 'customer');
        if (newlyAdded.length > 0 && isStaffActive) {
          const newest = newlyAdded[0];
          const statusLabel = newest?.status === 'pending' ? 'Onay Bekliyor' : 'Bilet Satın Alındı';
          showToast(
            `⏳ ${newest?.status === 'pending' ? 'Onay Bekleyen' : 'Canlı'} Rezervasyon: PNR: ${newest?.pnr} - ${newest?.passengers?.[0]?.firstName || 'Yolcu'} ${newest?.passengers?.[0]?.lastName || ''} (${newest?.passengers?.length || 1} Yolcu • ${statusLabel})`,
            'info'
          );
        }
      }
      setBookings(serverState.bookings);
    }
    if (Array.isArray(serverState.tickets)) {
      setTickets(serverState.tickets);
    }

    const resolvedSiteContent = serverState.siteContent
      ? normalizeLegacyBrand(serverState.siteContent)
      : INITIAL_SITE_CONTENT;
    if (serverState.siteContent) setSiteContent(resolvedSiteContent);

    const resolvedNews = Array.isArray(serverState.news) ? serverState.news : INITIAL_NEWS;
    if (Array.isArray(serverState.news)) setNews(resolvedNews);

    const resolvedInfoPages = (
      Array.isArray(serverState.infoPages) ? serverState.infoPages : INITIAL_INFO_PAGES
    ).map(sanitizeInfoPage);
    if (Array.isArray(serverState.infoPages) || needsSchemaUpgrade) setInfoPages(resolvedInfoPages);

    const resolvedAirports = (
      Array.isArray(serverState.airports)
        ? serverSchemaVer < 6 && hasLegacyAirports
          ? INITIAL_AIRPORTS
          : serverState.airports
        : INITIAL_AIRPORTS
    ).map(sanitizeAirport);
    if (Array.isArray(serverState.airports) || needsSchemaUpgrade) setAirports(resolvedAirports);

    const resolvedAircrafts = Array.isArray(serverState.aircrafts)
      ? serverSchemaVer < 6 && hasLegacyFleet
        ? INITIAL_AIRCRAFTS
        : serverState.aircrafts
      : INITIAL_AIRCRAFTS;
    if (Array.isArray(serverState.aircrafts)) setAircrafts(resolvedAircrafts);

    const resolvedCampaigns =
      Array.isArray(serverState.campaigns) && serverState.campaigns.length > 0
        ? serverState.campaigns
        : INITIAL_CAMPAIGNS;
    if (Array.isArray(serverState.campaigns) && serverState.campaigns.length > 0) {
      setCampaigns(resolvedCampaigns);
    }

    const resolvedDestinations =
      Array.isArray(serverState.destinations) && serverState.destinations.length > 0
        ? serverState.destinations
        : INITIAL_DESTINATIONS;
    if (Array.isArray(serverState.destinations) && serverState.destinations.length > 0) {
      setDestinations(resolvedDestinations);
    }

    if (serverState.rolePermissions) setRolePermissions(serverState.rolePermissions);
    if (Array.isArray(serverState.staffUsers)) setStaffUsers(serverState.staffUsers);

    // Perform one-time schemaVersion upgrade to v5 preserving non-legacy data
    if (needsSchemaUpgrade && !notifyNewBookings) {
      void realtimeSync.initializeServerStateIfEmpty(
        {
          schemaVersion: CURRENT_SCHEMA_VERSION,
          flights: resolvedFlights,
          siteContent: resolvedSiteContent,
          news: resolvedNews,
          airports: resolvedAirports,
          aircrafts: resolvedAircrafts,
          campaigns: resolvedCampaigns,
          destinations: resolvedDestinations,
          infoPages: resolvedInfoPages,
          rolePermissions: serverState.rolePermissions || DEFAULT_ROLE_PERMISSIONS,
          staffUsers: serverState.staffUsers || INITIAL_STAFF_USERS
        },
        true
      );
    }
  };

  const refreshServerSync = async () => {
    const serverState = await realtimeSync.syncFromServerIfChanged();
    if (serverState) {
      applyServerState(serverState, true);
    }
  };

  // Real-time synchronization lifecycle
  useEffect(() => {
    // 1. Connection status listener
    const unsubscribeConn = realtimeSync.onConnectionChange((connected, count, storageConfigured) => {
      setIsRealtimeConnected(connected);
      setConnectedClientsCount(count);
      setIsCloudStorageConfigured(storageConfigured);
    });

    // 2. Fetch server state on initial load
    realtimeSync.fetchServerState().then(({ state: serverState, storageConfigured }) => {
      setIsCloudStorageConfigured(storageConfigured);
      if (serverState && Object.keys(serverState).length > 0) {
        applyServerState(serverState, false);
      } else if (storageConfigured) {
        // Server store is empty, push clean initial v5 state to server
        realtimeSync.initializeServerStateIfEmpty({
          schemaVersion: CURRENT_SCHEMA_VERSION,
          flights: getInitialFlights(),
          bookings: [],
          tickets: [],
          siteContent: INITIAL_SITE_CONTENT,
          news: INITIAL_NEWS,
          airports: INITIAL_AIRPORTS,
          aircrafts: INITIAL_AIRCRAFTS,
          campaigns: INITIAL_CAMPAIGNS,
          destinations: INITIAL_DESTINATIONS,
          infoPages: INITIAL_INFO_PAGES,
          rolePermissions: DEFAULT_ROLE_PERMISSIONS,
          staffUsers: INITIAL_STAFF_USERS
        });
      }
      hasHydratedRef.current = true;
    });

    // 2b. Listen for state refresh updates (reconnect / Vercel cloud poll / tab focus)
    const unsubscribeRefresh = realtimeSync.onStateRefresh((serverState) => {
      applyServerState(serverState, true);
    });

    // 3. Listen to incoming sync actions from other clients / server
    const unsubscribeSync = realtimeSync.subscribe((action: SyncAction) => {
      const { type, payload } = action;
      const isStaffActive = Boolean(activeUserRef.current && activeUserRef.current.role !== 'customer');

      switch (type) {
        case 'BOOKING_CREATED': {
          const { booking, tickets: newTickets, updatedFlight } = payload;
          if (booking) {
            setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
          }
          if (newTickets && Array.isArray(newTickets)) {
            const ids = new Set(newTickets.map((t: any) => t.id));
            setTickets((prev) => [...newTickets, ...prev.filter((t) => !ids.has(t.id))]);
          }
          if (updatedFlight) {
            setFlights((prev) => prev.map((f) => (f.id === updatedFlight.id ? { ...f, ...updatedFlight } : f)));
          }
          if (isStaffActive) {
            showToast(
              `⏳ Onay Bekleyen Rezervasyon: PNR: ${booking?.pnr} - ${booking?.passengers?.[0]?.firstName || 'Yolcu'} ${booking?.passengers?.[0]?.lastName || ''} (${booking?.passengers?.length || 1} Yolcu)`,
              'info'
            );
          }
          break;
        }

        case 'BOOKING_APPROVED': {
          const { bookingId, pnr } = payload || {};
          if (bookingId) {
            setBookings((prev) =>
              prev.map((b) => (b.id === bookingId ? { ...b, status: 'confirmed' } : b))
            );
          }
          if (isStaffActive && pnr) {
            showToast(`✅ ${pnr} PNR'lı rezervasyon onaylandı.`, 'success');
          }
          break;
        }

        case 'BOOKINGS_APPROVED_ALL': {
          const ids = Array.isArray(payload?.bookingIds) ? new Set(payload.bookingIds) : null;
          setBookings((prev) =>
            prev.map((b) =>
              b.status === 'pending' && (!ids || ids.has(b.id)) ? { ...b, status: 'confirmed' } : b
            )
          );
          if (isStaffActive) {
            showToast('✅ Onay bekleyen tüm rezervasyonlar onaylandı.', 'success');
          }
          break;
        }

        case 'BOOKING_CANCELLED': {
          const { bookingId, pnr, updatedFlight } = payload;
          if (bookingId) {
            setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b)));
          }
          if (updatedFlight) {
            setFlights((prev) => prev.map((f) => (f.id === updatedFlight.id ? { ...f, ...updatedFlight } : f)));
          }
          if (isStaffActive) {
            showToast(`⚡ Canlı Bildirim: ${pnr} PNR'lı rezervasyon iptal edildi.`, 'info');
          }
          break;
        }

        case 'BOOKINGS_CLEARED': {
          setBookings([]);
          setTickets([]);
          setFlights((prev) => restoreFlightSeatCapacities(prev, aircraftsRef.current));
          if (isStaffActive) {
            showToast('⚡ Tüm rezervasyon ve bilet kayıtları temizlendi.', 'info');
          }
          break;
        }

        case 'CHECKIN_COMPLETED': {
          const { ticketId, seatNumber, pnr, passengerName } = payload;
          if (ticketId) {
            setTickets((prev) =>
              prev.map((t) =>
                t.id === ticketId
                  ? { ...t, status: 'checked_in', seatNumber: seatNumber || t.seatNumber }
                  : t
              )
            );
          }
          if (isStaffActive) {
            showToast(`⚡ Canlı Check-in: PNR: ${pnr} - ${passengerName || 'Yolcu'} koltuğu: ${seatNumber}`, 'info');
          }
          break;
        }

        case 'SITE_CONTENT_UPDATED': {
          setSiteContent((prev) => ({ ...prev, ...payload }));
          if (isStaffActive) {
            showToast(`⚡ Canlı Güncelleme: Firma adı, logo ve üst menü ayarları güncellendi.`, 'success');
          }
          break;
        }

        case 'FLIGHT_ADDED': {
          if (payload.flight) {
            setFlights((prev) => [payload.flight, ...prev.filter((f) => f.id !== payload.flight.id)]);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Yeni uçuş seferi eklendi (${payload.flight.flightNumber})`, 'success');
            }
          }
          break;
        }

        case 'FLIGHT_CANCELLED': {
          if (payload.flightId) {
            setFlights((prev) =>
              prev.map((f) =>
                f.id === payload.flightId
                  ? { ...f, bookingStatus: 'closed', operationalStatus: 'Cancelled' }
                  : f
              )
            );
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Bir uçuş seferi iptal edildi.`, 'info');
            }
          }
          break;
        }

        case 'FLIGHTS_UPDATED': {
          if (Array.isArray(payload.flights)) {
            setFlights(payload.flights);
            if (isStaffActive && payload.actionDescription) {
              showToast(`⚡ Canlı Güncelleme: ${payload.actionDescription}`, 'info');
            }
          }
          break;
        }

        case 'AIRCRAFTS_UPDATED': {
          if (Array.isArray(payload.aircrafts)) {
            setAircrafts(payload.aircrafts);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Uçak filosu güncellendi.`, 'info');
            }
          }
          break;
        }

        case 'AIRPORT_ADDED': {
          if (payload.airport) {
            setAirports((prev) => [...prev.filter((a) => a.id !== payload.airport.id), payload.airport]);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Yeni havalimanı eklendi (${payload.airport.iataCode})`, 'info');
            }
          }
          break;
        }

        case 'AIRPORTS_UPDATED': {
          if (Array.isArray(payload.airports)) {
            setAirports(payload.airports);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Havalimanları listesi güncellendi.`, 'info');
            }
          }
          break;
        }

        case 'CAMPAIGNS_UPDATED': {
          if (Array.isArray(payload.campaigns)) {
            setCampaigns(payload.campaigns);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Kampanyalar güncellendi.`, 'info');
            }
          }
          break;
        }

        case 'DESTINATIONS_UPDATED': {
          if (Array.isArray(payload.destinations)) {
            setDestinations(payload.destinations);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Popüler destinasyonlar güncellendi.`, 'info');
            }
          }
          break;
        }

        case 'NEWS_UPDATED': {
          if (Array.isArray(payload.news)) {
            setNews(payload.news);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Haber ve basın bültenleri güncellendi.`, 'info');
            }
          }
          break;
        }

        case 'INFO_PAGE_UPDATED': {
          if (payload.page) {
            setInfoPages((prev) => prev.map((p) => (p.id === payload.page.id ? { ...p, ...payload.page } : p)));
          }
          break;
        }

        case 'ROLE_PERMISSIONS_UPDATED': {
          if (payload.rolePermissions) {
            setRolePermissions(payload.rolePermissions);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Rol yetki matrisi güncellendi.`, 'info');
            }
          }
          break;
        }

        case 'STAFF_USERS_UPDATED': {
          if (Array.isArray(payload.staffUsers)) {
            setStaffUsers(payload.staffUsers);
            if (isStaffActive) {
              showToast(`⚡ Canlı Güncelleme: Personel listesi güncellendi.`, 'info');
            }
          }
          break;
        }

        case 'RESET_ALL_DATA': {
          localStorage.clear();
          window.location.reload();
          break;
        }

        default:
          break;
      }
    });

    return () => {
      unsubscribeConn();
      unsubscribeRefresh();
      unsubscribeSync();
    };
  }, []);

  // Local Storage Sync
  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.AIRPORTS, JSON.stringify(airports));
  }, [airports]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.AIRCRAFTS, JSON.stringify(aircrafts));
  }, [aircrafts]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.FLIGHTS, JSON.stringify(flights));
  }, [flights]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.SITE_CONTENT, JSON.stringify(siteContent));
  }, [siteContent]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.NEWS, JSON.stringify(news));
  }, [news]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.INFO_PAGES, JSON.stringify(infoPages));
  }, [infoPages]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.DESTINATIONS, JSON.stringify(destinations));
  }, [destinations]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.ROLE_PERMISSIONS, JSON.stringify(rolePermissions));
  }, [rolePermissions]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEYS.STAFF_USERS, JSON.stringify(staffUsers));
  }, [staffUsers]);

  // Permission Checker
  const hasPermission = (perm: PermissionKey): boolean => {
    if (!activeUser) return false;
    if (activeUser.role === 'super_admin') return true;
    const userPerms = rolePermissions[activeUser.role] || [];
    return userPerms.includes(perm);
  };

  const updateRolePermissions = (role: UserRole, perms: PermissionKey[]) => {
    setRolePermissions((prev) => {
      const next = {
        ...prev,
        [role]: perms
      };
      realtimeSync.dispatchAction('ROLE_PERMISSIONS_UPDATED', { rolePermissions: next });
      return next;
    });
  };

  const updateSiteContent = (updated: Partial<SiteContentConfig>) => {
    setSiteContent((prev) => ({ ...prev, ...updated }));
    realtimeSync.dispatchAction('SITE_CONTENT_UPDATED', updated);
  };

  const addNewsItem = (item: Omit<NewsItem, 'id' | 'publishedAt'>) => {
    const newItem: NewsItem = {
      ...item,
      id: `news-${Date.now()}`,
      publishedAt: new Date().toISOString().split('T')[0]
    };
    setNews((prev) => {
      const next = [newItem, ...prev];
      realtimeSync.dispatchAction('NEWS_UPDATED', { news: next });
      return next;
    });
  };

  const updateNewsItem = (id: string, updated: Partial<NewsItem>) => {
    setNews((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, ...updated } : n));
      realtimeSync.dispatchAction('NEWS_UPDATED', { news: next });
      return next;
    });
  };

  const deleteNewsItem = (id: string) => {
    setNews((prev) => {
      const next = prev.filter((n) => n.id !== id);
      realtimeSync.dispatchAction('NEWS_UPDATED', { news: next });
      return next;
    });
  };

  const updateInfoPage = (id: string, updated: Partial<InfoPage>) => {
    setInfoPages((prev) => {
      const next = prev.map((p) =>
        p.id === id || p.slug === id
          ? { ...p, ...updated, lastUpdated: new Date().toISOString().split('T')[0] }
          : p
      );
      const targetPage = next.find((p) => p.id === id || p.slug === id);
      if (targetPage) {
        realtimeSync.dispatchAction('INFO_PAGE_UPDATED', { page: targetPage });
      }
      return next;
    });
  };

  const openInfoPageBySlug = (slug: string) => {
    const page = infoPages.find((p) => p.slug === slug || p.id === slug);
    if (page) {
      setSelectedInfoPage(page);
    }
  };

  const addAircraft = (newAc: Omit<Aircraft, 'id'>) => {
    const created: Aircraft = {
      ...newAc,
      id: `ac-${Date.now()}`
    };
    setAircrafts((prev) => {
      const next = [created, ...prev];
      realtimeSync.dispatchAction('AIRCRAFTS_UPDATED', { aircrafts: next });
      return next;
    });
  };

  const updateAircraft = (id: string, updated: Partial<Aircraft>) => {
    setAircrafts((prev) => {
      const next = prev.map((ac) => (ac.id === id ? { ...ac, ...updated } : ac));
      realtimeSync.dispatchAction('AIRCRAFTS_UPDATED', { aircrafts: next });
      return next;
    });
  };

  const deleteAircraft = (id: string) => {
    setAircrafts((prev) => {
      const next = prev.filter((ac) => ac.id !== id);
      realtimeSync.dispatchAction('AIRCRAFTS_UPDATED', { aircrafts: next });
      return next;
    });
  };

  const toggleAircraftActive = (id: string) => {
    setAircrafts((prev) => {
      const next = prev.map((ac) => (ac.id === id ? { ...ac, isActive: !ac.isActive } : ac));
      realtimeSync.dispatchAction('AIRCRAFTS_UPDATED', { aircrafts: next });
      return next;
    });
  };

  const campaignSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const destinationSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateCampaign = (id: string, updated: Partial<Campaign>) => {
    setCampaigns((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...updated } : c));
      if (campaignSyncTimerRef.current) clearTimeout(campaignSyncTimerRef.current);
      campaignSyncTimerRef.current = setTimeout(() => {
        void realtimeSync.dispatchAction('CAMPAIGNS_UPDATED', { campaigns: next });
      }, 350);
      return next;
    });
  };

  const updateDestination = (id: string, updated: Partial<PopularDestination>) => {
    setDestinations((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, ...updated } : d));
      if (destinationSyncTimerRef.current) clearTimeout(destinationSyncTimerRef.current);
      destinationSyncTimerRef.current = setTimeout(() => {
        void realtimeSync.dispatchAction('DESTINATIONS_UPDATED', { destinations: next });
      }, 350);
      return next;
    });
  };

  const addDestination = (destData: Omit<PopularDestination, 'id'>) => {
    const newDest: PopularDestination = {
      ...destData,
      id: `dst-${Date.now()}`
    };
    setDestinations((prev) => {
      const next = [...prev, newDest];
      if (destinationSyncTimerRef.current) clearTimeout(destinationSyncTimerRef.current);
      void realtimeSync.dispatchAction('DESTINATIONS_UPDATED', { destinations: next });
      return next;
    });
  };

  const deleteDestination = (id: string) => {
    setDestinations((prev) => {
      const next = prev.filter((d) => d.id !== id);
      if (destinationSyncTimerRef.current) clearTimeout(destinationSyncTimerRef.current);
      void realtimeSync.dispatchAction('DESTINATIONS_UPDATED', { destinations: next });
      return next;
    });
  };

  const saveCampaignsAndDestinationsToLive = () => {
    if (campaignSyncTimerRef.current) clearTimeout(campaignSyncTimerRef.current);
    if (destinationSyncTimerRef.current) clearTimeout(destinationSyncTimerRef.current);
    void realtimeSync.dispatchAction('CAMPAIGNS_UPDATED', { campaigns });
    void realtimeSync.dispatchAction('DESTINATIONS_UPDATED', { destinations });
  };

  const addStaffUser = (newUser: Omit<User, 'id'> & { password?: string }) => {
    const { password, ...rest } = newUser;
    const user: User = {
      ...rest,
      passwordHash: password ? hashStaffPassword(password) : rest.passwordHash,
      id: `usr-staff-${Date.now()}`
    };
    setStaffUsers((prev) => {
      const next = [...prev, user];
      realtimeSync.dispatchAction('STAFF_USERS_UPDATED', { staffUsers: next });
      return next;
    });
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setStaffUsers((prev) => {
      const next = prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
      realtimeSync.dispatchAction('STAFF_USERS_UPDATED', { staffUsers: next });
      return next;
    });
    if (activeUser && activeUser.id === userId) {
      setActiveUser((prev) => (prev ? { ...prev, role: newRole } : null));
    }
  };

  const deleteStaffUser = (userId: string) => {
    setStaffUsers((prev) => {
      const next = prev.filter((u) => u.id !== userId);
      realtimeSync.dispatchAction('STAFF_USERS_UPDATED', { staffUsers: next });
      return next;
    });
  };

  const switchActiveStaffRole = (role: UserRole) => {
    const currentLoginRole = (activeUser as StaffSessionUser | null)?.loginRole || activeUser?.role;
    if (!activeUser || currentLoginRole !== 'super_admin') {
      return;
    }

    const matchingStaff = staffUsers.find((u) => u.role === role) || {
      id: `usr-${role}`,
      name: role.toUpperCase(),
      surname: 'Yetkilisi',
      email: `${role}@alphaairline.com`,
      role
    };
    const { passwordHash: _ignoredHash, ...safeStaff } = matchingStaff;
    const sessionUser: StaffSessionUser = {
      ...safeStaff,
      role,
      isExplicitLogin: true,
      authVersion: AUTH_SESSION_VERSION,
      loginRole: 'super_admin'
    };
    setActiveUser(sessionUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(sessionUser));
  };

  const loginStaff = (email: string, password?: string): { success: boolean; message?: string } => {
    const now = Date.now();
    if (loginLockedUntil > now) {
      const remainingSeconds = Math.ceil((loginLockedUntil - now) / 1000);
      return {
        success: false,
        message:
          language === 'en'
            ? `Too many failed attempts. Please wait ${remainingSeconds} seconds.`
            : `Çok fazla hatalı giriş denemesi. Lütfen ${remainingSeconds} saniye bekleyiniz.`
      };
    }

    const result = authenticateStaffCredentials({
      email,
      password,
      staffUsers,
      language
    });

    if (!result.success) {
      const nextFailures = failedLoginAttempts + 1;
      if (nextFailures >= 5) {
        setFailedLoginAttempts(0);
        setLoginLockedUntil(Date.now() + 15000);
        return {
          success: false,
          message:
            language === 'en'
              ? 'Too many failed attempts. Login temporarily locked for 15 seconds.'
              : 'Çok fazla hatalı deneme yapıldı. Giriş 15 saniye süreyle kilitlendi.'
        };
      }
      setFailedLoginAttempts(nextFailures);
      return { success: false, message: result.message };
    }

    setFailedLoginAttempts(0);
    setLoginLockedUntil(0);
    setActiveUser(result.user);
    setIsAdmin(true);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(result.user));
    setAuthModalOpen(false);
    setActiveView('admin');
    if (['#admin', '#staff', '#login'].includes(window.location.hash)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    showToast(
      language === 'en'
        ? `Welcome, ${result.user.name} ${result.user.surname}. Admin session started.`
        : `Hoş geldiniz, ${result.user.name} ${result.user.surname}. Yönetici oturumu açıldı.`,
      'success'
    );
    return { success: true };
  };

  const loginUser = (email: string, name: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    setActiveUser({
      id: `usr-cust-${Date.now()}`,
      name: name.trim() || 'Yolcu',
      surname: '',
      email: cleanEmail,
      role: 'customer'
    });
    setIsAdmin(false);
  };

  const logoutUser = () => {
    setActiveUser(null);
    setIsAdmin(false);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setActiveView('home');
    if (['#admin', '#staff', '#login'].includes(window.location.hash)) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    showToast(
      language === 'en' ? 'Staff session closed.' : 'Yetkili oturumu kapatıldı.',
      'info'
    );
  };

  const toggleAdminMode = () => {
    if (!activeUser || activeUser.role === 'customer') {
      setIsAdmin(false);
      setAuthModalOpen(true);
      return;
    }
    setIsAdmin((prev) => {
      const next = !prev;
      setActiveView(next ? 'admin' : 'home');
      return next;
    });
  };

  const handleSetActiveView = (view: AppView) => {
    if (view === 'admin' && (!activeUser || activeUser.role === 'customer')) {
      setIsAdmin(false);
      setAuthModalOpen(true);
      return;
    }
    setActiveView(view);
  };

  // Actions
  const setSearchQuery = (query: SearchQuery) => {
    setSearchQueryState(query);
    setActiveView('results');
  };

  const selectFlightForBooking = (flight: Flight) => {
    setSelectedFlight(flight);
    const adultCount = searchQuery?.adults || 1;
    const childCount = searchQuery?.children || 0;
    const infantCount = searchQuery?.infants || 0;
    const initialPassengers: Passenger[] = [];
    const baseTs = Date.now();
    let idx = 0;

    for (let i = 0; i < adultCount; i++) {
      initialPassengers.push({
        id: `p-${baseTs}-${idx++}`,
        firstName: '',
        lastName: '',
        gender: 'M',
        dateOfBirth: '1995-05-15',
        passengerType: 'adult',
        nationality: 'TR',
        idOrPassportNo: '',
        cabinClass: searchQuery?.cabinClass || 'economy'
      });
    }
    for (let i = 0; i < childCount; i++) {
      initialPassengers.push({
        id: `p-${baseTs}-${idx++}`,
        firstName: '',
        lastName: '',
        gender: 'F',
        dateOfBirth: '2018-06-15',
        passengerType: 'child',
        nationality: 'TR',
        idOrPassportNo: '',
        cabinClass: searchQuery?.cabinClass || 'economy'
      });
    }
    for (let i = 0; i < infantCount; i++) {
      initialPassengers.push({
        id: `p-${baseTs}-${idx++}`,
        firstName: '',
        lastName: '',
        gender: 'F',
        dateOfBirth: '2025-02-10',
        passengerType: 'infant',
        nationality: 'TR',
        idOrPassportNo: '',
        cabinClass: searchQuery?.cabinClass || 'economy'
      });
    }

    setPassengers(initialPassengers);
    setSelectedSeats({});
    setActiveView('passengers');
  };

  const setPassengerDetails = (newPassengers: Passenger[], email: string, phone: string) => {
    setPassengers(newPassengers);
    setContactEmail(email);
    setContactPhone(phone);
    setActiveView('seats');
  };

  const assignSeat = (passengerId: string, seatNumber: string) => {
    setSelectedSeats((prev) => {
      const copy = { ...prev };
      Object.keys(copy).forEach((pid) => {
        if (copy[pid] === seatNumber) delete copy[pid];
      });
      copy[passengerId] = seatNumber;
      return copy;
    });
  };

  // Generate unique 6-character PNR (e.g. ALP84X)
  const generateUniquePnr = (): string => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let pnr = 'ALP';
    for (let i = 0; i < 3; i++) {
      pnr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pnr;
  };

  const completePayment = (
    cardInfo: { cardLastFour: string; cardBrand: string },
    extraServicesTotal: number = 0
  ): Booking => {
    if (!selectedFlight) throw new Error('No flight selected');

    const pnr = generateUniquePnr();
    const selectedCabin = searchQuery?.cabinClass || 'economy';
    const basePricePerPerson = getFlightPriceByCabin(selectedFlight, selectedCabin);
    const taxPerPerson = Math.round(basePricePerPerson * 0.18);
    const subtotal = (basePricePerPerson + taxPerPerson) * passengers.length;

    let seatSurcharges = 0;
    passengers.forEach((p) => {
      const assignedSeat = selectedSeats[p.id];
      if (assignedSeat) {
        seatSurcharges += calculateSeatSurcharge(assignedSeat, p.cabinClass || selectedCabin);
      }
    });

    const totalAmount = subtotal + seatSurcharges + extraServicesTotal;
    const cabinBaggage = getCabinBaggageKg(selectedCabin);

    const bookingId = `bk-${Date.now()}`;
    const newBooking: Booking = {
      id: bookingId,
      pnr,
      flightId: selectedFlight.id,
      passengers: passengers.map((p) => ({
        ...p,
        cabinClass: p.cabinClass || selectedCabin,
        selectedSeat: selectedSeats[p.id] || 'Girişte Belirlenecek'
      })),
      contactEmail,
      contactPhone,
      totalAmount,
      currency: '₺',
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      paymentDetails: {
        id: `pay-${Date.now()}`,
        bookingId,
        transactionRef: `TRX-${Date.now()}`,
        cardLastFour: cardInfo.cardLastFour,
        cardBrand: cardInfo.cardBrand,
        amount: totalAmount,
        currency: '₺',
        status: 'successful',
        paidAt: new Date().toISOString()
      }
    };

    const newTickets: Ticket[] = newBooking.passengers.map((passenger, index) => {
      const ticketNum = `235-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      return {
        id: `tkt-${Date.now()}-${index}`,
        ticketNumber: ticketNum,
        bookingId: newBooking.id,
        pnr: newBooking.pnr,
        passenger,
        flight: selectedFlight,
        seatNumber: passenger.selectedSeat || 'TBA',
        cabinClass: passenger.cabinClass,
        baggageKg: cabinBaggage,
        qrCodeData: `ALPHA-AIRLINE|${newBooking.pnr}|${ticketNum}|${passenger.firstName} ${passenger.lastName}|${selectedFlight.flightNumber}|${selectedFlight.originAirport.iataCode}-${selectedFlight.destinationAirport.iataCode}`,
        status: 'issued',
        issuedAt: new Date().toISOString()
      };
    });

    const updatedFlightObj: Flight = {
      ...selectedFlight,
      availableEcoEconomySeats:
        selectedCabin === 'eco_economy'
          ? Math.max(0, selectedFlight.availableEcoEconomySeats - passengers.length)
          : selectedFlight.availableEcoEconomySeats,
      availableEconomySeats:
        selectedCabin === 'economy'
          ? Math.max(0, selectedFlight.availableEconomySeats - passengers.length)
          : selectedFlight.availableEconomySeats,
      availablePremiumEconomySeats:
        selectedCabin === 'premium_economy'
          ? Math.max(0, selectedFlight.availablePremiumEconomySeats - passengers.length)
          : selectedFlight.availablePremiumEconomySeats
    };

    setFlights((prev) =>
      prev.map((f) => (f.id === selectedFlight.id ? updatedFlightObj : f))
    );

    setBookings((prev) => [newBooking, ...prev]);
    setTickets((prev) => [...newTickets, ...prev]);
    setCurrentBooking(newBooking);
    setActiveView('confirmation');

    // Broadcast across all clients in real-time
    realtimeSync.dispatchAction('BOOKING_CREATED', {
      booking: newBooking,
      tickets: newTickets,
      updatedFlight: updatedFlightObj,
      bookedSeats: Object.values(selectedSeats)
    });

    return newBooking;
  };

  const findBooking = (pnr: string, surname: string): Booking | null => {
    const cleanPnr = pnr.trim().toUpperCase();
    const cleanSurname = surname.trim().toLowerCase();

    const found = bookings.find((b) => {
      const matchesPnr = b.pnr.toUpperCase() === cleanPnr;
      const matchesSurname = b.passengers.some(
        (p) => p.lastName.trim().toLowerCase() === cleanSurname
      );
      return matchesPnr && matchesSurname;
    });

    return found || null;
  };

  const checkinFlight = (pnr: string, surname: string): Ticket | null => {
    const booking = findBooking(pnr, surname);
    if (!booking || booking.status !== 'confirmed') return null;

    const bookedFlight = flights.find((f) => f.id === booking.flightId);
    // Cannot check in for past expired flights
    if (bookedFlight && new Date(bookedFlight.departureTime).getTime() <= Date.now()) {
      return null;
    }

    const userTicket = tickets.find((t) => t.bookingId === booking.id);
    if (userTicket) {
      setTickets((prev) =>
        prev.map((t) => (t.id === userTicket.id ? { ...t, status: 'checked_in' } : t))
      );

      realtimeSync.dispatchAction('CHECKIN_COMPLETED', {
        ticketId: userTicket.id,
        seatNumber: userTicket.seatNumber,
        pnr: booking.pnr,
        passengerName: `${userTicket.passenger.firstName} ${userTicket.passenger.lastName}`
      });

      return { ...userTicket, status: 'checked_in' };
    }
    return null;
  };

  const getTicketsForBooking = (bookingId: string): Ticket[] => {
    return tickets.filter((t) => t.bookingId === bookingId);
  };

  const syncAllFlights = () => {
    setFlights((prev) => {
      const next = syncFlightsWithCurrentTime(prev);
      realtimeSync.dispatchAction('FLIGHTS_UPDATED', {
        flights: next,
        actionDescription: 'Tüm uçuş saatleri güncel zamana senkronize edildi'
      });
      return next;
    });
  };

  // Admin Actions
  const addAirport = (newAptData: Omit<Airport, 'id'>) => {
    const newApt: Airport = {
      ...newAptData,
      id: `apt-${Date.now()}`
    };
    setAirports((prev) => {
      const next = [...prev, newApt];
      realtimeSync.dispatchAction('AIRPORT_ADDED', { airport: newApt });
      return next;
    });
  };

  const deleteAirport = (airportId: string) => {
    setAirports((prev) => {
      const next = prev.filter((a) => a.id !== airportId || a.iataCode === 'ALA');
      realtimeSync.dispatchAction('AIRPORTS_UPDATED', { airports: next });
      return next;
    });
  };

  const addFlight = (
    newFlightData: Omit<
      Flight,
      'id' | 'availableEcoEconomySeats' | 'availableEconomySeats' | 'availablePremiumEconomySeats'
    >
  ) => {
    const ac = aircrafts.find((a) => a.id === newFlightData.aircraftId);
    const routeCheck = validateFleetRouteAssignment(
      ac || { model: newFlightData.aircraftModel },
      newFlightData.originAirport?.iataCode,
      newFlightData.destinationAirport?.iataCode
    );
    if (!routeCheck.valid) {
      showToast(routeCheck.reason || 'Seçilen uçak bu destinasyona uçamaz!', 'error');
      return;
    }

    const cols = ac?.seatsPerRow?.length || 6;
    const newFlight: Flight = {
      ...newFlightData,
      id: `fl-${Date.now()}`,
      availableEcoEconomySeats: (ac?.ecoEconomyRows ?? 24) * cols,
      availableEconomySeats: (ac?.economyRows ?? 10) * cols,
      availablePremiumEconomySeats: (ac?.premiumEconomyRows ?? 2) * cols
    };
    setFlights((prev) => {
      const next = [newFlight, ...prev];
      realtimeSync.dispatchAction('FLIGHT_ADDED', { flight: newFlight });
      return next;
    });
  };

  const updateFlightStatus = (flightId: string, status: OperationalStatus) => {
    setFlights((prev) => {
      const next = prev.map((f) => (f.id === flightId ? { ...f, operationalStatus: status } : f));
      realtimeSync.dispatchAction('FLIGHTS_UPDATED', {
        flights: next,
        actionDescription: `Uçuş durumu güncellendi: ${status}`
      });
      return next;
    });
  };

  const cancelFlight = (flightId: string) => {
    setFlights((prev) => {
      const next = prev.map((f) => (f.id === flightId ? { ...f, operationalStatus: 'Cancelled' as const, bookingStatus: 'closed' as const } : f));
      realtimeSync.dispatchAction('FLIGHT_CANCELLED', { flightId });
      return next;
    });
  };

  const deleteFlight = (flightId: string) => {
    setFlights((prev) => {
      const next = prev.filter((f) => f.id !== flightId);
      realtimeSync.dispatchAction('FLIGHTS_UPDATED', {
        flights: next,
        actionDescription: 'Bir uçuş seferi kaldırıldı'
      });
      return next;
    });
  };

  const clearAllFlights = () => {
    setFlights([]);
    realtimeSync.dispatchAction('FLIGHTS_UPDATED', {
      flights: [],
      actionDescription: 'Tüm uçuş tarifeleri temizlendi'
    });
  };

  const cancelBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    let updatedF: Flight | undefined;
    if (target && target.status !== 'cancelled') {
      const flight = flights.find((f) => f.id === target.flightId);
      if (flight) {
        const cabin = target.passengers?.[0]?.cabinClass || 'economy';
        const paxLen = target.passengers.length;
        updatedF = {
          ...flight,
          availableEcoEconomySeats:
            cabin === 'eco_economy' ? flight.availableEcoEconomySeats + paxLen : flight.availableEcoEconomySeats,
          availableEconomySeats:
            cabin === 'economy' ? flight.availableEconomySeats + paxLen : flight.availableEconomySeats,
          availablePremiumEconomySeats:
            cabin === 'premium_economy'
              ? flight.availablePremiumEconomySeats + paxLen
              : flight.availablePremiumEconomySeats
        };
        setFlights((prev) => prev.map((f) => (f.id === flight.id ? updatedF! : f)));
      }
    }

    setBookings((prev) => {
      const next = prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' as const } : b));
      realtimeSync.dispatchAction('BOOKING_CANCELLED', {
        bookingId,
        pnr: target?.pnr || '',
        updatedFlight: updatedF
      });
      return next;
    });
  };

  const approveBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'confirmed' as const } : b))
    );
    setCurrentBooking((prev) =>
      prev && prev.id === bookingId ? { ...prev, status: 'confirmed' } : prev
    );
    realtimeSync.dispatchAction('BOOKING_APPROVED', {
      bookingId,
      pnr: target?.pnr || '',
      approvedAt: new Date().toISOString()
    });
  };

  const approveAllPendingBookings = () => {
    const pendingIds = bookings.filter((b) => b.status === 'pending').map((b) => b.id);
    if (pendingIds.length === 0) return;
    const idSet = new Set(pendingIds);
    setBookings((prev) =>
      prev.map((b) => (idSet.has(b.id) ? { ...b, status: 'confirmed' as const } : b))
    );
    setCurrentBooking((prev) =>
      prev && idSet.has(prev.id) ? { ...prev, status: 'confirmed' } : prev
    );
    realtimeSync.dispatchAction('BOOKINGS_APPROVED_ALL', {
      bookingIds: pendingIds,
      approvedAt: new Date().toISOString()
    });
  };

  const clearAllBookings = () => {
    setBookings([]);
    setTickets([]);
    setCurrentBooking(null);
    setFlights((prev) => restoreFlightSeatCapacities(prev, aircrafts));
    realtimeSync.dispatchAction('BOOKINGS_CLEARED', {});
  };

  const resetAllData = () => {
    localStorage.clear();
    safeSetLocalStorage(SCHEMA_VERSION_KEY, DATA_SCHEMA_VERSION);
    const freshFlights = getInitialFlights();
    setAirports(INITIAL_AIRPORTS);
    setAircrafts(INITIAL_AIRCRAFTS);
    setFlights(freshFlights);
    setCampaigns(INITIAL_CAMPAIGNS);
    setDestinations(INITIAL_DESTINATIONS);
    setSiteContent(INITIAL_SITE_CONTENT);
    setNews(INITIAL_NEWS);
    setInfoPages(INITIAL_INFO_PAGES);
    setSelectedInfoPage(null);
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    setStaffUsers(INITIAL_STAFF_USERS);
    setBookings([]);
    setTickets([]);
    setActiveUser(null);
    setIsAdmin(false);
    setActiveView('home');
    void realtimeSync.dispatchAction('RESET_ALL_DATA', {}).then(() => {
      void realtimeSync.initializeServerStateIfEmpty(
        {
          schemaVersion: CURRENT_SCHEMA_VERSION,
          flights: freshFlights,
          bookings: [],
          tickets: [],
          siteContent: INITIAL_SITE_CONTENT,
          news: INITIAL_NEWS,
          airports: INITIAL_AIRPORTS,
          aircrafts: INITIAL_AIRCRAFTS,
          campaigns: INITIAL_CAMPAIGNS,
          destinations: INITIAL_DESTINATIONS,
          infoPages: INITIAL_INFO_PAGES,
          rolePermissions: DEFAULT_ROLE_PERMISSIONS,
          staffUsers: INITIAL_STAFF_USERS
        },
        true
      );
    });
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        activeView,
        setActiveView: handleSetActiveView,
        airports,
        aircrafts,
        addAircraft,
        updateAircraft,
        deleteAircraft,
        toggleAircraftActive,
        flights,
        bookings,
        tickets,
        campaigns,
        destinations,
        siteContent,
        updateSiteContent,
        news,
        addNewsItem,
        updateNewsItem,
        deleteNewsItem,
        selectedNewsArticle,
        setSelectedNewsArticle,
        infoPages,
        updateInfoPage,
        selectedInfoPage,
        setSelectedInfoPage,
        openInfoPageBySlug,
        rolePermissions,
        updateRolePermissions,
        hasPermission,
        staffUsers,
        addStaffUser,
        updateUserRole,
        deleteStaffUser,
        switchActiveStaffRole,
        updateCampaign,
        updateDestination,
        addDestination,
        deleteDestination,
        saveCampaignsAndDestinationsToLive,
        searchQuery,
        selectedFlight,
        passengers,
        contactEmail,
        contactPhone,
        selectedSeats,
        currentBooking,
        setCurrentBooking,
        activeUser,
        isAdmin,
        toggleAdminMode,
        setSearchQuery,
        selectFlightForBooking,
        setPassengerDetails,
        assignSeat,
        completePayment,
        findBooking,
        getTicketsForBooking,
        connectedClientsCount,
        isRealtimeConnected,
        isCloudStorageConfigured,
        shareModalOpen,
        setShareModalOpen,
        refreshServerSync,
        flightDetailsModal,
        setFlightDetailsModal,
        authModalOpen,
        setAuthModalOpen,
        loginStaff,
        loginUser,
        logoutUser,
        checkinFlight,
        addAirport,
        deleteAirport,
        addFlight,
        updateFlightStatus,
        cancelFlight,
        deleteFlight,
        clearAllFlights,
        cancelBooking,
        approveBooking,
        approveAllPendingBookings,
        clearAllBookings,
        syncAllFlights,
        resetAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
