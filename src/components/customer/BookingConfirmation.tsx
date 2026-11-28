import React, { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { generateTicketPDF } from '../../utils/pdfGenerator';
import { TicketCard } from './TicketCard';
import { SamrukFrame } from '../common/CentralAsianMotif';
import confetti from 'canvas-confetti';
import {
  CheckCircle,
  Clock,
  Home,
  Plane,
  RefreshCw,
  ShieldAlert,
  XCircle
} from 'lucide-react';

export const BookingConfirmation: React.FC = () => {
  const {
    currentBooking,
    bookings,
    flights,
    tickets,
    setActiveView,
    refreshServerSync,
    t,
    language
  } = useApp();

  const liveBooking = currentBooking
    ? bookings.find((b) => b.id === currentBooking.id) || currentBooking
    : null;

  const hasCelebratedRef = useRef(false);

  useEffect(() => {
    hasCelebratedRef.current = false;
  }, [liveBooking?.id]);

  useEffect(() => {
    if (liveBooking?.status === 'confirmed' && !hasCelebratedRef.current) {
      hasCelebratedRef.current = true;
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.55 }
      });
    }
  }, [liveBooking?.status]);

  // Poll shared server state while pending so admin approval appears automatically
  useEffect(() => {
    if (!liveBooking || liveBooking.status !== 'pending') return;
    const timer = setInterval(() => {
      void refreshServerSync();
    }, 2000);
    return () => clearInterval(timer);
  }, [liveBooking?.id, liveBooking?.status]);

  if (!liveBooking) {
    setActiveView('home');
    return null;
  }

  const bookedFlight = flights.find((f) => f.id === liveBooking.flightId);
  const bookingTickets = tickets.filter((tkt) => tkt.bookingId === liveBooking.id);

  const handleDownloadPDF = async (ticketIndex: number = 0) => {
    if (!bookedFlight || liveBooking.status !== 'confirmed') return;
    const tkt = bookingTickets[ticketIndex] || bookingTickets[0];
    const passenger = liveBooking.passengers[ticketIndex] || liveBooking.passengers[0];

    await generateTicketPDF(tkt, bookedFlight, passenger);
  };

  if (liveBooking.status === 'pending') {
    const depTime = bookedFlight?.departureTime ? bookedFlight.departureTime.split('T')[1].substring(0, 5) : '--:--';
    const depDate = bookedFlight?.departureTime ? bookedFlight.departureTime.split('T')[0] : '';

    return (
      <div className="max-w-[820px] w-full mx-auto px-4 sm:px-6 py-10 animate-fade-in">
        <SamrukFrame innerClassName="p-6 sm:p-10 space-y-6 text-center" showCrown>
          <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 border-2 border-amber-300 flex items-center justify-center mx-auto shadow-sm">
            <Clock className="w-9 h-9 animate-pulse" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-xs font-black uppercase tracking-wider">
              {language === 'tr' ? 'Yönetici Onayı Bekleniyor' : 'Awaiting Administrator Approval'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-brand-navy">
              {language === 'tr'
                ? 'Ödemeniz Alındı — Onay Bekleniyor'
                : 'Payment Received — Pending Approval'}
            </h2>
            <p className="text-sm text-brand-muted max-w-lg mx-auto leading-relaxed">
              {language === 'tr'
                ? 'Ödeme adımını başarıyla geçtiniz. Biletiniz güvenlik ve operasyon kontrolü için onay sırasına alındı; yönetici onayladığı anda biletiniz bu ekranda görünür hale gelecektir.'
                : 'Your payment has been received. Your booking is in the approval queue and your boarding pass will automatically appear on this screen once approved by the administrator.'}
            </p>
          </div>

          {/* PNR Box */}
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-brand-bg border-2 border-amber-400/70 shadow-2xs">
            <span className="text-xs font-bold text-brand-muted uppercase tracking-wider">
              {t('confirm_pnr_label')}
            </span>
            <span className="font-mono font-black text-2xl sm:text-3xl tracking-widest text-brand-navy">
              {liveBooking.pnr}
            </span>
          </div>

          {/* Reservation Summary Card (No Boarding Pass shown yet) */}
          <div className="text-left bg-white rounded-2xl border border-brand-border p-5 space-y-4 shadow-2xs">
            {bookedFlight && (
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm font-extrabold text-brand-navy">
                  <Plane className="w-4 h-4 text-brand-blue" />
                  <span>{bookedFlight.flightNumber}</span>
                  <span className="text-slate-300">•</span>
                  <span>
                    {bookedFlight.originAirport.city} ({bookedFlight.originAirport.iataCode}) ➔{' '}
                    {bookedFlight.destinationAirport.city} ({bookedFlight.destinationAirport.iataCode})
                  </span>
                </div>
                <div className="text-xs font-bold text-brand-blue">
                  {depDate} • {depTime}
                </div>
              </div>
            )}

            <div className="space-y-2">
              {liveBooking.passengers.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-brand-bg border border-brand-border/70 text-xs"
                >
                  <div>
                    <span className="font-extrabold text-brand-navy uppercase">
                      {p.firstName} {p.lastName}
                    </span>
                    <span className="text-brand-muted ml-2">
                      ({language === 'tr' ? 'Koltuk' : 'Seat'}: <b>{p.selectedSeat || 'TBA'}</b>)
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[11px] font-extrabold">
                    {language === 'tr' ? 'Bilet: Onay Bekliyor' : 'Ticket: Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            <span>
              {language === 'tr'
                ? 'Canlı takip aktif — Yönetici onay tuşuna bastığında biletiniz otomatik olarak açılır.'
                : 'Live sync active — Your ticket will appear automatically once approved.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void refreshServerSync()}
              className="px-6 py-3 bg-brand-navy hover:bg-slate-800 text-white font-heading font-bold rounded-2xl shadow-sm flex items-center gap-2 transition-all cursor-pointer text-xs"
            >
              <RefreshCw className="w-4 h-4 text-brand-gold" />
              <span>{language === 'tr' ? 'Onay Durumunu Kontrol Et' : 'Check Approval Status'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-brand-navy font-heading font-bold rounded-2xl flex items-center gap-2 transition-all cursor-pointer text-xs"
            >
              <Home className="w-4 h-4" />
              <span>{t('confirm_return_home')}</span>
            </button>
          </div>
        </SamrukFrame>
      </div>
    );
  }

  if (liveBooking.status === 'cancelled') {
    return (
      <div className="max-w-[700px] w-full mx-auto px-4 sm:px-6 py-10 animate-fade-in">
        <SamrukFrame innerClassName="p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <XCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-extrabold font-heading text-brand-navy">
            {language === 'tr' ? 'Rezervasyon Onaylanmadı / İptal Edildi' : 'Booking Not Approved / Cancelled'}
          </h2>
          <p className="text-sm text-brand-muted">
            {language === 'tr'
              ? `${liveBooking.pnr} PNR kodlu rezervasyon iptal edilmiştir. Bu rezervasyon için biniş kartı görüntülenemez.`
              : `Booking ${liveBooking.pnr} has been cancelled. Boarding passes are unavailable.`}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className="px-6 py-3 bg-brand-blue text-white font-heading font-bold rounded-2xl inline-flex items-center gap-2 cursor-pointer text-xs"
            >
              <Home className="w-4 h-4" />
              <span>{t('confirm_return_home')}</span>
            </button>
          </div>
        </SamrukFrame>
      </div>
    );
  }

  return (
    <div className="max-w-[920px] w-full mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-in">
      {/* Success Badge */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm animate-bounce">
          <CheckCircle className="w-10 h-10 stroke-[2.25]" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-brand-navy">
          {t('confirm_success_title')}
        </h2>
        <p className="text-sm text-brand-muted max-w-md mx-auto">
          {t('confirm_success_desc')}
        </p>

        {/* Big PNR Box */}
        <div className="mt-4 inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-white border-2 border-brand-gold/70 shadow-sm">
          <span className="text-xs font-bold text-brand-muted uppercase tracking-wider">
            {t('confirm_pnr_label')}
          </span>
          <span className="font-mono font-black text-2xl sm:text-3xl tracking-widest text-brand-navy">
            {liveBooking.pnr}
          </span>
        </div>
      </div>

      {/* Commemorative Boarding Passes (Hatıra Biletleri) List — Visible only after confirmation */}
      {bookedFlight && liveBooking.status === 'confirmed' && (
        <div className="space-y-6">
          {bookingTickets.map((tkt, idx) => (
            <TicketCard
              key={tkt.id}
              booking={liveBooking}
              flight={bookedFlight}
              ticket={tkt}
              passengerIndex={idx}
              onDownloadPdf={() => handleDownloadPDF(idx)}
              showDownloadBtn={true}
              isStandaloneView={false}
            />
          ))}
        </div>
      )}

      {/* Return to Home / Navigation */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
        <button
          type="button"
          onClick={() => setActiveView('home')}
          className="px-8 py-3.5 bg-brand-blue hover:bg-blue-600 text-white font-heading font-bold rounded-2xl shadow-elevated flex items-center gap-2 transition-all cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>{t('confirm_return_home')}</span>
        </button>
      </div>
    </div>
  );
};
