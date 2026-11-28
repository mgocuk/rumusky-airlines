import React from 'react';
import { useApp } from '../../context/AppContext';
import { Campaign } from '../../types';
import { CentralAsianCorner, CentralAsianDivider } from '../common/CentralAsianMotif';
import { Sparkles } from 'lucide-react';

export const Campaigns: React.FC = () => {
  const { campaigns, flights, language, t, setSearchQuery } = useApp();

  const handleCampaignClick = (cmp: Campaign) => {
    const matchingFlight = flights
      .filter(
        (f) =>
          f.bookingStatus === 'open' &&
          f.operationalStatus !== 'Cancelled' &&
          f.originAirport.iataCode === cmp.targetOrigin &&
          f.destinationAirport.iataCode === cmp.targetDestination
      )
      .sort((a, b) => a.departureTime.localeCompare(b.departureTime))[0];

    const dateStr = matchingFlight?.departureTime
      ? matchingFlight.departureTime.split('T')[0]
      : '2026-12-05';

    setSearchQuery({
      tripType: 'one-way',
      originIata: cmp.targetOrigin,
      destinationIata: cmp.targetDestination,
      departureDate: dateStr,
      adults: 1,
      children: 0,
      infants: 0,
      cabinClass: 'economy'
    });
  };

  return (
    <section className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-6">
      <CentralAsianDivider className="mb-8" />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-brand-navy font-heading">
            {t('campaigns_title')}
          </h3>
          <p className="text-xs sm:text-sm text-brand-muted mt-1">
            {language === 'tr' ? 'İpek Yolu ve dünya rotalarında sezonun seçkin fırsatları' : 'Exclusive seasonal offers along the Silk Road & worldwide routes'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {campaigns.map((cmp) => {
          const title = language === 'en' ? cmp.titleEn : cmp.title;
          const subtitle = language === 'en' ? cmp.subtitleEn : cmp.subtitle;
          const badge = language === 'en' ? cmp.badgeTextEn : cmp.badgeText;
          const cta = language === 'en' ? cmp.ctaLabelEn : cmp.ctaLabel;

          return (
            <div
              key={cmp.id}
              onClick={() => handleCampaignClick(cmp)}
              className="group relative rounded-2xl overflow-hidden cursor-pointer shadow-subtle hover:shadow-elevated transition-all duration-300 border border-brand-border hover:border-brand-gold/70 flex flex-col justify-end min-h-[260px] p-6 text-white"
            >
              {/* Dynamic Image with Light Airy Lower Scrim */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                style={{ backgroundImage: `url(${cmp.imageUrl})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/85 via-brand-navy/35 to-transparent" />

              {/* Samruk Inner Frame & 4-Corner Accents */}
              <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#E6C376]/40 group-hover:border-[#E6C376]/75 transition-colors z-10" />
              <CentralAsianCorner position="tl" variant="light" className="absolute top-2.5 left-2.5 w-9 h-9 opacity-80 z-10" />
              <CentralAsianCorner position="tr" variant="light" className="absolute top-2.5 right-2.5 w-9 h-9 opacity-80 z-10" />
              <CentralAsianCorner position="bl" variant="light" className="absolute bottom-2.5 left-2.5 w-9 h-9 opacity-80 z-10" />
              <CentralAsianCorner position="br" variant="light" className="absolute bottom-2.5 right-2.5 w-9 h-9 opacity-80 z-10" />

              {/* Content */}
              <div className="relative z-10 flex flex-col items-start gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#071628]/90 text-[#ECC97E] border border-[#C49238]/65 shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#E6C376]" />
                  {badge}
                </span>

                <h4 className="text-xl sm:text-2xl font-bold font-heading text-white group-hover:text-brand-goldLight transition-colors">
                  {title}
                </h4>

                <p className="text-xs sm:text-sm text-slate-100 line-clamp-2 leading-relaxed max-w-md">
                  {subtitle}
                </p>

                <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-goldLight group-hover:translate-x-1 transition-transform">
                  <span>{cta}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
