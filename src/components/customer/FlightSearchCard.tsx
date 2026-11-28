import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { CabinClass, SearchQuery } from '../../types';
import { CentralAsianCorner, SamrukCrest } from '../common/CentralAsianMotif';
import {
  PlaneTakeoff,
  PlaneLanding,
  ArrowLeftRight,
  Users,
  Search,
  Check,
  ChevronDown,
  Sparkles
} from 'lucide-react';

export const FlightSearchCard: React.FC = () => {
  const { airports, flights, language, t, setSearchQuery, siteContent } = useApp();

  const [isInteracting, setIsInteracting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const [tripType, setTripType] = useState<'one-way' | 'round-trip'>('one-way');
  const [originIata, setOriginIata] = useState('ALA');
  const [destinationIata, setDestinationIata] = useState('SAW');
  const [departureDate, setDepartureDate] = useState('2026-12-05');
  const [returnDate, setReturnDate] = useState('2026-12-10');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabinClass, setCabinClass] = useState<CabinClass>('economy');

  // Autocomplete dropdowns
  const [originOpen, setOriginOpen] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  const [passengerOpen, setPassengerOpen] = useState(false);
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);
  const passengerRef = useRef<HTMLDivElement>(null);

  const findSuggestedDateForRoute = (orig: string, dest: string) => {
    const match = flights
      .filter(
        (f) =>
          f.bookingStatus === 'open' &&
          f.operationalStatus !== 'Cancelled' &&
          f.originAirport.iataCode === orig &&
          f.destinationAirport.iataCode === dest
      )
      .sort((a, b) => a.departureTime.localeCompare(b.departureTime))[0];
    return match?.departureTime ? match.departureTime.split('T')[0] : null;
  };

  // Close dropdowns & reset focus on outside click (no forced date restriction)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setIsInteracting(false);
        setOriginOpen(false);
        setDestOpen(false);
        setPassengerOpen(false);
      } else {
        if (originRef.current && !originRef.current.contains(e.target as Node)) {
          setOriginOpen(false);
        }
        if (destRef.current && !destRef.current.contains(e.target as Node)) {
          setDestOpen(false);
        }
        if (passengerRef.current && !passengerRef.current.contains(e.target as Node)) {
          setPassengerOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwapAirports = () => {
    const nextOrigin = destinationIata;
    const nextDest = originIata;
    setOriginIata(nextOrigin);
    setDestinationIata(nextDest);
    const suggested = findSuggestedDateForRoute(nextOrigin, nextDest);
    if (suggested) setDepartureDate(suggested);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (originIata === destinationIata) {
      setValidationError(
        language === 'tr'
          ? 'Kalkış ve varış havalimanı aynı olamaz!'
          : 'Origin and destination airports must be different!'
      );
      return;
    }

    setValidationError(null);

    const query: SearchQuery = {
      tripType,
      originIata,
      destinationIata,
      departureDate,
      returnDate: tripType === 'round-trip' ? returnDate : undefined,
      adults,
      children,
      infants,
      cabinClass
    };

    setSearchQuery(query);
  };

  const originAirport = airports.find((a) => a.iataCode === originIata) || airports[0];
  const destAirport = airports.find((a) => a.iataCode === destinationIata) || airports[1] || airports[0];

  const filteredOrigins = airports.filter(
    (a) =>
      a.city.toLowerCase().includes(originFilter.toLowerCase()) ||
      a.cityEn.toLowerCase().includes(originFilter.toLowerCase()) ||
      a.name.toLowerCase().includes(originFilter.toLowerCase()) ||
      a.iataCode.toLowerCase().includes(originFilter.toLowerCase())
  );

  const filteredDests = airports.filter(
    (a) =>
      a.city.toLowerCase().includes(destFilter.toLowerCase()) ||
      a.cityEn.toLowerCase().includes(destFilter.toLowerCase()) ||
      a.name.toLowerCase().includes(destFilter.toLowerCase()) ||
      a.iataCode.toLowerCase().includes(destFilter.toLowerCase())
  );

  const totalPassengers = adults + children + infants;
  const configuredOpacity = siteContent.searchCardOpacity !== undefined ? siteContent.searchCardOpacity : 70;
  const configuredBlur = siteContent.searchCardBlur !== undefined ? siteContent.searchCardBlur : 12;
  const isActive = isInteracting || originOpen || destOpen || passengerOpen;

  return (
    <div
      ref={cardRef}
      onClick={() => setIsInteracting(true)}
      onFocusCapture={() => setIsInteracting(true)}
      style={{
        backgroundColor: isActive
          ? 'rgba(255, 255, 255, 0.98)'
          : `rgba(255, 255, 255, ${configuredOpacity / 100})`,
        backdropFilter: `blur(${configuredBlur}px)`,
        WebkitBackdropFilter: `blur(${configuredBlur}px)`
      }}
      className={`relative overflow-visible rounded-3xl border transition-all duration-300 p-5 sm:p-7 text-left ${
        isActive
          ? 'border-[#C49238]/80 shadow-2xl ring-2 ring-[#C49238]/25 scale-[1.002]'
          : 'border-[#C49238]/55 shadow-xl hover:border-[#C49238]/80 hover:shadow-2xl'
      }`}
    >
      {/* Samruk Otağ Frame Accents (pointer-events-none so dropdowns stay clickable & unclipped) */}
      <div className="pointer-events-none absolute top-0 inset-x-10 h-[2px] bg-gradient-to-r from-transparent via-[#E6C376]/85 to-transparent" />
      <div className="pointer-events-none absolute inset-1.5 rounded-[20px] border border-[#C49238]/25" />
      <CentralAsianCorner position="tl" className="absolute top-1.5 left-1.5 w-8 h-8 opacity-80" />
      <CentralAsianCorner position="tr" className="absolute top-1.5 right-1.5 w-8 h-8 opacity-80" />
      <CentralAsianCorner position="bl" className="absolute bottom-1.5 left-1.5 w-8 h-8 opacity-80" />
      <CentralAsianCorner position="br" className="absolute bottom-1.5 right-1.5 w-8 h-8 opacity-80" />

      {/* Top Centered Samruk Crown Badge */}
      <div className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 px-3 py-0.5 rounded-full bg-[#071628] border border-[#E6C376]/75 shadow-[0_2px_10px_rgba(6,19,34,0.28)] flex items-center justify-center">
        <SamrukCrest className="w-10 h-5" />
      </div>

      {/* Top Bar: Trip Types & Cabin & Idle State Indicator */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-brand-border/60">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTripType('one-way')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              tripType === 'one-way'
                ? 'bg-brand-navy text-white shadow-xs border border-brand-gold/40'
                : isActive
                ? 'text-brand-muted hover:bg-brand-ivory/70'
                : 'text-brand-navy/80 bg-brand-ivory/60 hover:bg-brand-ivory'
            }`}
          >
            {t('search_one_way')}
          </button>
          <button
            type="button"
            onClick={() => setTripType('round-trip')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              tripType === 'round-trip'
                ? 'bg-brand-navy text-white shadow-xs border border-brand-gold/40'
                : isActive
                ? 'text-brand-muted hover:bg-brand-ivory/70'
                : 'text-brand-navy/80 bg-brand-ivory/60 hover:bg-brand-ivory'
            }`}
          >
            {t('search_round_trip')}
          </button>
          <span className="hidden sm:inline-block px-3 py-1 text-xs font-medium text-brand-muted/70 bg-brand-ivory/60 rounded-lg cursor-not-allowed">
            {t('search_multi_city')}
          </span>
        </div>

        {/* Right side: Cabin Switcher + Idle hint badge */}
        <div className="flex items-center gap-2">
          {!isActive && (
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-navy bg-brand-goldLight px-3 py-1 rounded-full border border-brand-gold/35 shadow-2xs">
              <Sparkles className="w-3 h-3 text-brand-gold" />
              <span>{language === 'tr' ? 'Sefer aramak için tıklayın' : 'Click to search flights'}</span>
            </span>
          )}

          {/* Cabin Switcher: Eco Ekonomi / Ekonomi / Premium Ekonomi */}
          <div className={`flex items-center p-1 rounded-xl transition-colors ${
            isActive ? 'bg-slate-100' : 'bg-white/75 border border-white/70'
          }`}>
            <button
              type="button"
              onClick={() => setCabinClass('eco_economy')}
              className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                cabinClass === 'eco_economy'
                  ? 'bg-white text-brand-navy shadow-xs font-bold border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('search_cabin_eco_economy')}
            </button>
            <button
              type="button"
              onClick={() => setCabinClass('economy')}
              className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                cabinClass === 'economy'
                  ? 'bg-white text-brand-blue shadow-xs font-bold border border-brand-blue/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('search_cabin_economy')}
            </button>
            <button
              type="button"
              onClick={() => setCabinClass('premium_economy')}
              className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                cabinClass === 'premium_economy'
                  ? 'bg-[#071628] text-[#ECC97E] shadow-xs font-bold border border-[#C49238]/60'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('search_cabin_premium_economy')}
            </button>
          </div>
        </div>
      </div>

      {validationError && (
        <div className="mt-3 p-3 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
          {validationError}
        </div>
      )}

      {/* Main Search Form Inputs */}
      <form onSubmit={handleSearchSubmit} className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Origin Airport */}
        <div className="lg:col-span-3 relative" ref={originRef}>
          <label className="text-[11px] font-bold text-brand-muted uppercase tracking-wider mb-1 block">
            {t('search_from')}
          </label>
          <div
            onClick={() => setOriginOpen(!originOpen)}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all h-[58px] cursor-pointer ${
              isActive
                ? 'bg-slate-50 border-slate-200/90 hover:border-brand-blue/60 focus-within:bg-white'
                : 'bg-white/70 hover:bg-white/95 border-white/80 shadow-2xs'
            }`}
          >
            <PlaneTakeoff className="w-5 h-5 text-brand-blue flex-shrink-0" />
            <div className="flex flex-col text-left overflow-hidden">
              <span className="font-extrabold text-brand-navy text-sm leading-tight truncate">
                {language === 'en' ? originAirport.cityEn : originAirport.city} ({originAirport.iataCode})
              </span>
              <span className="text-[10px] text-brand-muted truncate">
                {originAirport.name}
              </span>
            </div>
          </div>

          {/* Autocomplete Dropdown */}
          {originOpen && (
            <div className="absolute top-[82px] left-0 w-full sm:w-80 bg-white rounded-xl shadow-elevated border border-brand-border z-50 p-2 animate-fade-in max-h-72 overflow-y-auto">
              <input
                type="text"
                placeholder={t('search_airport_placeholder')}
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-brand-border rounded-lg mb-2 focus:outline-hidden focus:border-brand-blue"
                autoFocus
              />
              <div className="space-y-1">
                {filteredOrigins.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      setOriginIata(a.iataCode);
                      setOriginOpen(false);
                      setOriginFilter('');
                      const suggested = findSuggestedDateForRoute(a.iataCode, destinationIata);
                      if (suggested) setDepartureDate(suggested);
                    }}
                    className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer hover:bg-blue-50 transition-colors ${
                      a.iataCode === originIata ? 'bg-blue-50/80 font-bold text-brand-blue' : 'text-brand-navy'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{language === 'en' ? a.cityEn : a.city} ({a.iataCode})</div>
                      <div className="text-[10px] text-brand-muted">{a.name}</div>
                    </div>
                    {a.iataCode === originIata && <Check className="w-3.5 h-3.5 text-brand-blue" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Airport Swap Button */}
        <div className="lg:col-span-1 flex items-center justify-center -my-2 lg:my-0 lg:pt-5">
          <button
            type="button"
            onClick={handleSwapAirports}
            title={t('search_swap')}
            className={`w-9 h-9 rounded-full border shadow-xs hover:border-brand-blue text-brand-navy hover:text-brand-blue flex items-center justify-center transition-transform active:scale-95 z-10 cursor-pointer ${
              isActive ? 'bg-white border-brand-border' : 'bg-white/90 border-white/80'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        {/* Destination Airport */}
        <div className="lg:col-span-3 relative" ref={destRef}>
          <label className="text-[11px] font-bold text-brand-muted uppercase tracking-wider mb-1 block">
            {t('search_to')}
          </label>
          <div
            onClick={() => setDestOpen(!destOpen)}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all h-[58px] cursor-pointer ${
              isActive
                ? 'bg-slate-50 border-slate-200/90 hover:border-brand-blue/60 focus-within:bg-white'
                : 'bg-white/70 hover:bg-white/95 border-white/80 shadow-2xs'
            }`}
          >
            <PlaneLanding className="w-5 h-5 text-brand-cyan flex-shrink-0" />
            <div className="flex flex-col text-left overflow-hidden">
              <span className="font-extrabold text-brand-navy text-sm leading-tight truncate">
                {language === 'en' ? destAirport.cityEn : destAirport.city} ({destAirport.iataCode})
              </span>
              <span className="text-[10px] text-brand-muted truncate">
                {destAirport.name}
              </span>
            </div>
          </div>

          {/* Autocomplete Dropdown */}
          {destOpen && (
            <div className="absolute top-[82px] left-0 w-full sm:w-80 bg-white rounded-xl shadow-elevated border border-brand-border z-50 p-2 animate-fade-in max-h-72 overflow-y-auto">
              <input
                type="text"
                placeholder={t('search_airport_placeholder')}
                value={destFilter}
                onChange={(e) => setDestFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-brand-border rounded-lg mb-2 focus:outline-hidden focus:border-brand-blue"
                autoFocus
              />
              <div className="space-y-1">
                {filteredDests.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      setDestinationIata(a.iataCode);
                      setDestOpen(false);
                      setDestFilter('');
                      const suggested = findSuggestedDateForRoute(originIata, a.iataCode);
                      if (suggested) setDepartureDate(suggested);
                    }}
                    className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer hover:bg-blue-50 transition-colors ${
                      a.iataCode === destinationIata ? 'bg-blue-50/80 font-bold text-brand-blue' : 'text-brand-navy'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{language === 'en' ? a.cityEn : a.city} ({a.iataCode})</div>
                      <div className="text-[10px] text-brand-muted">{a.name}</div>
                    </div>
                    {a.iataCode === destinationIata && <Check className="w-3.5 h-3.5 text-brand-blue" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Departure & Return Dates (No date limits — any admin-scheduled date allowed) */}
        <div className="lg:col-span-3 grid grid-cols-2 gap-2">
          {/* Departure Date */}
          <div>
            <label className="text-[11px] font-bold text-brand-muted uppercase tracking-wider mb-1 block">
              {t('search_departure_date')}
            </label>
            <div className="relative">
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className={`w-full h-[58px] px-2 sm:px-2.5 py-2 text-xs font-bold text-brand-navy rounded-xl border transition-all focus:border-brand-blue focus:outline-hidden ${
                  isActive
                    ? 'bg-slate-50 border-slate-200/90 focus:bg-white'
                    : 'bg-white/70 hover:bg-white/95 border-white/80'
                }`}
              />
            </div>
          </div>

          {/* Return Date */}
          <div>
            <label className="text-[11px] font-bold text-brand-muted uppercase tracking-wider mb-1 block">
              {t('search_return_date')}
            </label>
            <div className="relative">
              <input
                type="date"
                disabled={tripType === 'one-way'}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className={`w-full h-[58px] px-2 sm:px-2.5 py-2 text-xs font-bold rounded-xl border transition-all focus:outline-hidden ${
                  tripType === 'one-way'
                    ? 'bg-slate-100/60 text-slate-400 cursor-not-allowed border-transparent'
                    : isActive
                    ? 'bg-slate-50 border-slate-200/90 text-brand-navy focus:bg-white focus:border-brand-blue'
                    : 'bg-white/70 hover:bg-white/95 border-white/80 text-brand-navy'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Passengers & Search Button */}
        <div className="lg:col-span-2 flex flex-col justify-end">
          <label className="text-[11px] font-bold text-brand-muted uppercase tracking-wider mb-1 block">
            {t('search_passengers')}
          </label>
          <div className="relative" ref={passengerRef}>
            <div
              onClick={() => setPassengerOpen(!passengerOpen)}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all h-[58px] cursor-pointer ${
                isActive
                  ? 'bg-slate-50 border-slate-200/90 hover:border-brand-blue/60'
                  : 'bg-white/70 hover:bg-white/95 border-white/80 shadow-2xs'
              }`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <Users className="w-4 h-4 text-brand-navy flex-shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-brand-navy truncate">
                  {totalPassengers} {language === 'tr' ? 'Yolcu' : 'Pax'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </div>

            {/* Passenger Selector Popup */}
            {passengerOpen && (
              <div className="absolute top-[68px] right-0 w-64 bg-white rounded-xl shadow-elevated border border-brand-border p-4 z-50 animate-fade-in space-y-3">
                {/* Adults */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-brand-navy">{t('search_adults')}</div>
                    <div className="text-[10px] text-brand-muted">12+ yaş</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{adults}</span>
                    <button
                      type="button"
                      onClick={() => setAdults(Math.min(9, adults + 1))}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-brand-navy">{t('search_children')}</div>
                    <div className="text-[10px] text-brand-muted">2-11 yaş</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setChildren(Math.max(0, children - 1))}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{children}</span>
                    <button
                      type="button"
                      onClick={() => setChildren(Math.min(5, children + 1))}
                      className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPassengerOpen(false)}
                  className="w-full py-1.5 bg-brand-blue text-white rounded-lg text-xs font-bold"
                >
                  Tamam
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="lg:col-span-12 mt-2">
          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#08182B] via-[#1E5B70] to-[#08182B] hover:brightness-110 text-white font-heading font-bold text-base shadow-elevated border border-[#D8AE58]/70 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            <Search className="w-5 h-5 stroke-[2.5] text-[#E6C376]" />
            <span>{t('search_btn')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
