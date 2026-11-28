import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking } from '../../types';
import { generateTicketPDF } from '../../utils/pdfGenerator';
import { TicketCard } from './TicketCard';
import { Search, Download, AlertCircle, Plane, Clock, RefreshCw, XCircle } from 'lucide-react';
import { SamrukFrame } from '../common/CentralAsianMotif';

export const ManageBooking: React.FC = () => {
  const { findBooking, bookings, flights, tickets, refreshServerSync, t } = useApp();

  const [pnrInput, setPnrInput] = useState('');
  const [surnameInput, setSurnameInput] = useState('');
  const [searched, setSearched] = useState(false);
  const [foundBooking, setFoundBooking] = useState<Booking | null>(null);

  const liveBooking = foundBooking
    ? bookings.find((b) => b.id === foundBooking.id) || foundBooking
    : null;

  useEffect(() => {
    if (!liveBooking || liveBooking.status !== 'pending') return;
    const timer = setInterval(() => {
      void refreshServerSync();
    }, 2500);
    return () => clearInterval(timer);
  }, [liveBooking?.id, liveBooking?.status]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const result = findBooking(pnrInput, surnameInput);
    setFoundBooking(result);
  };

  const bookedFlight = liveBooking ? flights.find((f) => f.id === liveBooking.flightId) : null;
  const bookingTickets = liveBooking ? tickets.filter((tkt) => tkt.bookingId === liveBooking.id) : [];

  const handleDownloadTicket = async (index: number) => {
    if (!bookedFlight || !liveBooking || liveBooking.status !== 'confirmed') return;
    const ticket = bookingTickets[index] || bookingTickets[0];
    const passenger = liveBooking.passengers[index] || liveBooking.passengers[0];
    await generateTicketPDF(ticket, bookedFlight, passenger);
  };

  return (
    <div className="max-w-[850px] w-full mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-brand-navy">
          {t('manage_title')}
        </h2>
        <p className="text-sm text-brand-muted mt-2 max-w-lg mx-auto">
          {t('manage_subtitle')}
        </p>
      </div>

      {/* Lookup Card */}
      <SamrukFrame className="mb-8" innerClassName="p-6 sm:p-8" showCrown>
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-wider block mb-1">
              {t('manage_pnr_input')}
            </label>
            <input
              type="text"
              required
              placeholder="Örn: ALP84A"
              value={pnrInput}
              onChange={(e) => setPnrInput(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 bg-brand-bg rounded-xl border border-brand-border text-base font-mono font-bold tracking-widest uppercase focus:border-brand-blue focus:outline-hidden"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="text-xs font-bold text-brand-muted uppercase tracking-wider block mb-1">
              {t('manage_surname_input')}
            </label>
            <input
              type="text"
              required
              placeholder="Örn: Gocuk"
              value={surnameInput}
              onChange={(e) => setSurnameInput(e.target.value)}
              className="w-full px-4 py-3 bg-brand-bg rounded-xl border border-brand-border text-base font-bold focus:border-brand-blue focus:outline-hidden"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-[#08182B] via-[#1E5B70] to-[#08182B] hover:brightness-110 text-white border border-[#D8AE58]/60 font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all"
            >
              <Search className="w-4 h-4 text-[#E6C376]" />
              <span>Bul</span>
            </button>
          </div>
        </form>
      </SamrukFrame>

      {/* Not Found State */}
      {searched && !liveBooking && (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{t('manage_not_found')}</span>
        </div>
      )}

      {/* Found Booking Details */}
      {liveBooking && bookedFlight && (() => {
        const isPastFlight = new Date(bookedFlight.departureTime).getTime() <= Date.now();
        const isPending = liveBooking.status === 'pending';
        const isCancelled = liveBooking.status === 'cancelled';

        return (
          <SamrukFrame className="animate-fade-in">
            <div className="bg-gradient-to-r from-[#071628] via-[#0E243E] to-[#071628] border-b border-[#C49238]/50 text-[#FFFDF8] px-6 py-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Plane className="w-5 h-5 text-[#E6C376]" />
                <span className="font-heading font-bold text-sm tracking-wide">
                  PNR: {liveBooking.pnr} • {bookedFlight.flightNumber}
                </span>
              </div>
              {isPending ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-200 border border-amber-300/60 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span>Onay Bekleniyor</span>
                </span>
              ) : isCancelled ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-200 border border-rose-400/50">
                  İptal Edildi
                </span>
              ) : isPastFlight ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-[#E8DFCE] border border-white/20">
                  Geçmiş Sefer (Tamamlandı)
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#E6C376]/20 text-[#F3DC99] border border-[#E6C376]/50">
                  Onaylandı (Aktif Sefer)
                </span>
              )}
            </div>

            {isPending ? (
              <div className="mx-6 mt-4 p-4 bg-amber-50 rounded-xl border border-amber-300 text-amber-900 text-xs font-semibold flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
                  <span>
                    Ödemeniz alınmıştır; biletiniz şu anda yönetici onayı beklemektedir. Onaylandığı anda biniş kartınız bu ekranda otomatik görünür hale gelecektir.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshServerSync()}
                  className="px-3 py-1.5 rounded-lg bg-amber-200/70 hover:bg-amber-200 text-amber-950 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Durumu Yenile</span>
                </button>
              </div>
            ) : isCancelled ? (
              <div className="mx-6 mt-4 p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Bu rezervasyon iptal edilmiştir. Bilet ve biniş kartı görüntülenemez.</span>
              </div>
            ) : isPastFlight ? (
              <div className="mx-6 mt-4 p-3 bg-slate-100 rounded-xl border border-slate-200 text-slate-700 text-xs font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                <span>Bu uçuşun kalkış zamanı geçmişte kalmıştır. Gerçekleşmiş geçmiş uçuşunuzun e-bilet dökümünü aşağıdan indirebilirsiniz.</span>
              </div>
            ) : (
              <div className="mx-6 mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Uçuşunuz güncel ve onaylanmıştır. Uçuş saatinden en az 2 saat önce havalimanında bulunmanız gerekmektedir.</span>
              </div>
            )}

            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-2xl font-black text-brand-navy">{bookedFlight.originAirport.iataCode}</div>
                <div className="text-xs text-brand-muted">{bookedFlight.originAirport.city}</div>
                <div className="text-xs font-semibold text-brand-blue mt-1">
                  {bookedFlight.departureTime.split('T')[0]} ({bookedFlight.departureTime.split('T')[1].substring(0, 5)})
                </div>
              </div>

              <div className="text-center">
                <Plane className="w-5 h-5 text-brand-blue mx-auto mb-1 rotate-90" />
                <div className="text-xs text-brand-muted">{bookedFlight.aircraftModel}</div>
              </div>

              <div className="text-right">
                <div className="text-2xl font-black text-brand-navy">{bookedFlight.destinationAirport.iataCode}</div>
                <div className="text-xs text-brand-muted">{bookedFlight.destinationAirport.city}</div>
                <div className="text-xs font-semibold text-brand-blue mt-1">
                  {bookedFlight.arrivalTime.split('T')[0]} ({bookedFlight.arrivalTime.split('T')[1].substring(0, 5)})
                </div>
              </div>
            </div>

            <div className="p-6 divide-y divide-slate-100">
              {liveBooking.passengers.map((p, idx) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-brand-navy">{p.firstName} {p.lastName}</h4>
                    <p className="text-xs text-brand-muted">
                      Koltuk: <span className="font-bold text-brand-blue">{p.selectedSeat || 'Girişte'}</span> • {p.cabinClass.toUpperCase()}
                    </p>
                  </div>
                  {liveBooking.status === 'confirmed' ? (
                    <button
                      onClick={() => handleDownloadTicket(idx)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-brand-navy text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-brand-blue" />
                      <span>PDF Bilet İndir</span>
                    </button>
                  ) : liveBooking.status === 'pending' ? (
                    <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Onay Bekleniyor</span>
                    </span>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                      İptal Edildi
                    </span>
                  )}
                </div>
              ))}
            </div>

            {liveBooking.status === 'confirmed' && bookingTickets.length > 0 && (
              <div className="px-6 pb-6 space-y-4">
                {bookingTickets.map((tkt, idx) => (
                  <TicketCard
                    key={tkt.id}
                    booking={liveBooking}
                    flight={bookedFlight}
                    ticket={tkt}
                    passengerIndex={idx}
                    onDownloadPdf={() => handleDownloadTicket(idx)}
                    showDownloadBtn={true}
                    isStandaloneView={false}
                  />
                ))}
              </div>
            )}
          </SamrukFrame>
      ); })()}
    </div>
  );
};
