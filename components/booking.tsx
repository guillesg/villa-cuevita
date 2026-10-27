"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  LockKeyhole,
  Moon,
  X,
} from "lucide-react";
import Calendar from "./calendar";
import {
  addDays,
  canBook,
  formatDate,
  isDate,
  nightsBetween,
} from "@/lib/dates";
export default function Booking({
  onClose,
  lang,
  initialDate = "",
  live,
  price,
}: {
  onClose: () => void;
  lang: "es" | "en";
  initialDate?: string;
  live: boolean;
  price: number;
}) {
  const en = lang === "en";
  const dialog = useRef<HTMLDialogElement>(null);
  const [date, setDate] = useState(initialDate);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fetch("/api/availability", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const data = await r.json();
        let dates: string[] = data.dates;
        if (data.demo) {
          try {
            const blocks = JSON.parse(
              localStorage.getItem("cuevita-demo-blocks") || "[]",
            );
            if (Array.isArray(blocks))
              dates = blocks
                .filter(
                  (b: { start: string; end: string }) =>
                    isDate(b.start) && isDate(b.end),
                )
                .flatMap((b: { start: string; end: string }) =>
                  nightsBetween(b.start, b.end),
                );
          } catch {
            /* Empty demo if browser storage is unavailable. */
          }
        }
        setUnavailable(dates);
      })
      .catch(() =>
        setError(
          en
            ? "We could not load availability. Please close and try again."
            : "No hemos podido cargar la disponibilidad. Cierra e inténtalo de nuevo.",
        ),
      )
      .finally(() => setLoading(false));
    return () => {
      document.body.style.overflow = previous;
    };
  }, [en]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!live) {
      setStep(2);
      return;
    }
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          start: date,
          lang,
          consent: values.consent === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      window.location.assign(result.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="booking-dialog"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
      aria-labelledby="booking-title"
    >
      <div className="dialog-top">
        <span className="eyebrow">
          VILLA CUEVITA · {en ? "DIRECT BOOKING" : "RESERVA DIRECTA"}
        </span>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label={en ? "Close" : "Cerrar"}
        >
          <X size={21} />
        </button>
      </div>
      <h2 id="booking-title">
        {step === 2
          ? en
            ? "Your escape starts here."
            : "Tu escapada empieza aquí."
          : step === 1
            ? en
              ? "A little about you."
              : "Un poquito sobre ti."
            : en
              ? "Make time for yourself."
              : "Hazle un hueco a la calma."}
      </h2>
      {!live && (
        <div className="demo-note">
          {en
            ? "Preview · Sample price. No payment or real booking will be made."
            : "Demostración · Precio de ejemplo. No se cobra ni se realiza una reserva real."}
        </div>
      )}
      {step === 0 && (
        <>
          <p className="muted">
            {en
              ? "Choose your arrival. We will save three nights for you."
              : "Elige tu llegada. Tu salida será tres noches después."}
          </p>
          {loading ? (
            <p role="status">
              {en ? "Loading availability…" : "Consultando disponibilidad…"}
            </p>
          ) : (
            <Calendar
              selected={date}
              onSelect={setDate}
              unavailable={unavailable}
              lang={lang}
            />
          )}
          {date && (
            <div className="stay-summary">
              <span>
                <CalendarDays size={18} />
                {formatDate(date, lang)} → {formatDate(addDays(date, 3), lang)}
              </span>
              <span>
                <Moon size={16} />3 {en ? "nights" : "noches"}
              </span>
            </div>
          )}
          <button
            className="button primary full"
            disabled={loading || !!error || !canBook(date, unavailable)}
            onClick={() => setStep(1)}
          >
            {en ? "Continue" : "Continuar"}
            <ArrowRight size={18} />
          </button>
        </>
      )}
      {step === 1 && (
        <form onSubmit={submit}>
          <button
            type="button"
            className="back-link"
            onClick={() => {
              setStep(0);
              setError("");
            }}
          >
            <ArrowLeft size={15} />
            {formatDate(date, lang)} — {formatDate(addDays(date, 3), lang)} · 3{" "}
            {en ? "nights" : "noches"}
          </button>
          <div className="form-grid">
            <label>
              {en ? "Full name" : "Nombre y apellidos"}
              <input
                name="name"
                required
                minLength={3}
                maxLength={120}
                autoComplete="name"
                placeholder={en ? "Your full name" : "Tu nombre completo"}
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="hola@ejemplo.com"
                maxLength={254}
              />
            </label>
            <label>
              {en ? "Phone" : "Teléfono"}
              <input
                name="phone"
                type="tel"
                required
                minLength={6}
                maxLength={30}
                autoComplete="tel"
                placeholder="+34 600 000 000"
              />
            </label>
            <label>
              {en ? "Guests" : "Huéspedes"}
              <select name="guests" defaultValue="2">
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} {en ? "guest(s)" : n === 1 ? "persona" : "personas"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="checkbox-label">
            <input type="checkbox" name="consent" required />
            <span>
              {en ? "I have read and accept the " : "He leído y acepto la "}
              <a href="/privacidad" target="_blank" rel="noreferrer">
                {en ? "privacy policy" : "política de privacidad"}
              </a>
              {en ? " and " : " y las "}
              <a href="/condiciones" target="_blank" rel="noreferrer">
                {en ? "booking terms" : "condiciones de reserva"}
              </a>
              .
            </span>
          </label>
          <div className="total-row">
            <span>{en ? "Total · 3 nights" : "Total · 3 noches"}</span>
            <strong>{price.toLocaleString(lang)} €</strong>
          </div>
          <button className="button primary full" disabled={busy}>
            {busy
              ? en
                ? "Preparing secure payment…"
                : "Preparando pago seguro…"
              : live
                ? en
                  ? "Continue to payment"
                  : "Continuar al pago"
                : en
                  ? "Try booking flow"
                  : "Probar reserva"}
            <LockKeyhole size={17} />
          </button>
          <p className="secure-note">
            {live
              ? en
                ? "Secure payment through Stripe"
                : "Pago seguro a través de Stripe"
              : en
                ? "Use fictional details. Nothing is saved."
                : "Usa datos ficticios. No se guardará ningún dato."}
          </p>
        </form>
      )}
      {step === 2 && (
        <div className="demo-success">
          <div className="success-icon">
            <Check />
          </div>
          <p>
            {en
              ? "The booking flow is ready to explore."
              : "Ya puedes recorrer la experiencia de reserva."}
          </p>
          <p className="muted">
            {en
              ? "This was a demonstration. These dates have not been reserved. Live bookings will be available when the owner has connected payments and confirmed the property details."
              : "Esta ha sido una prueba. Las fechas no se han reservado. Las reservas reales se activarán al conectar los pagos y confirmar los datos del alojamiento."}
          </p>
          <button className="button primary full" onClick={onClose}>
            {en ? "Back to the house" : "Volver a la casa"}
            <ArrowRight size={18} />
          </button>
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </dialog>
  );
}
