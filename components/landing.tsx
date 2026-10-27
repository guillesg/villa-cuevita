"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Heart,
  MapPin,
  Menu,
  Moon,
  Mountain,
  Shell,
  Images,
  Sun,
  Waves,
  X,
} from "lucide-react";
import Booking from "./booking";
import Gallery from "./gallery";
import { photos } from "@/lib/photos";
import InteriorCarousel from "./interior-carousel";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <a
      href="/"
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label="Villa Cuevita, inicio"
    >
      <span className="brand-mark">
        <span />
        <span />
        <span />
      </span>
      <span>
        villa cuevita<small>GÁLDAR · GRAN CANARIA</small>
      </span>
    </a>
  );
}

export default function Landing({
  lang,
  live,
  price,
}: {
  lang: "es" | "en";
  live: boolean;
  price: number;
}) {
  const en = lang === "en";
  const [booking, setBooking] = useState(false);
  const [menu, setMenu] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [cancelled, setCancelled] = useState(false);
  useEffect(() => {
    setCancelled(
      new URLSearchParams(window.location.search).get("reserva") ===
        "cancelada",
    );
  }, []);
  const nav = [
    [en ? "The house" : "La casa", "#la-casa"],
    [en ? "The experience" : "La experiencia", "#experiencia"],
    [en ? "The Camino" : "El Camino", "#el-camino"],
    [en ? "Good to know" : "Antes de venir", "#preguntas"],
  ];
  function reserve() {
    setMenu(false);
    setBooking(true);
  }
  return (
    <div lang={lang}>
      <a href="#contenido" className="skip-link">
        {en ? "Skip to content" : "Saltar al contenido"}
      </a>
      <div className="announcement">
        <Sun size={13} />
        <span>
          {en
            ? "A little hideaway. A different side of Gran Canaria."
            : "Un pequeño refugio. Otra forma de vivir Gran Canaria."}
        </span>
        <span className="announcement-location">28° N · 15° W</span>
      </div>
      <header className="header">
        <Brand />
        <nav
          aria-label={en ? "Main navigation" : "Navegación principal"}
          className={menu ? "navigation open" : "navigation"}
        >
          {nav.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenu(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a
            href={en ? "/" : "/en"}
            className="language"
            aria-label={en ? "Cambiar a español" : "Switch to English"}
          >
            {en ? "EN" : "ES"}
            <ChevronDown size={12} />
          </a>
          <button className="button primary header-book" onClick={reserve}>
            {en ? "Your escape" : "Reserva tu escapada"}
            <ArrowUpRight size={15} />
          </button>
          <button
            className="icon-button menu-button"
            aria-label={en ? "Toggle menu" : "Abrir menú"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="contenido">
        {cancelled && (
          <div className="cancel-notice" role="status">
            <span>
              {en
                ? "You left the payment page. The booking has not been confirmed; dates may remain held until the payment session expires (about 30 minutes)."
                : "Has salido del pago. La reserva no se ha confirmado; las fechas pueden seguir retenidas hasta que caduque la sesión (unos 30 minutos)."}
            </span>
            <button
              className="icon-button"
              aria-label={en ? "Dismiss notice" : "Cerrar aviso"}
              onClick={() => setCancelled(false)}
            >
              <X size={16} />
            </button>
          </div>
        )}
        <section className="hero">
          <div className="hero-visual">
            <Image
              src={photos.hero}
              alt={
                en
                  ? "Villa Cuevita terrace and pool surrounded by the mountains of Gáldar"
                  : "Terraza y piscina de Villa Cuevita entre las montañas de Gáldar"
              }
              fill
              priority
              sizes="(max-width: 700px) 100vw, 56vw"
              className="hero-image"
            />
            <div className="hero-shade" />
            <button
              className="hero-gallery-button"
              onClick={() => setGalleryIndex(4)}
            >
              <Images size={17} />
              {en ? "Explore the house" : "Ver fotos de la casa"}
              <span>07</span>
            </button>
          </div>
          <div className="hero-content">
            <span className="location-pill">
              <MapPin size={13} />
              GÁLDAR, GRAN CANARIA
            </span>
            <h1>
              {en ? (
                <>
                  Some places
                  <br />
                  make you
                  <br />
                  <em>pause.</em>
                </>
              ) : (
                <>
                  Hay lugares
                  <br />
                  que te hacen
                  <br />
                  <em>parar.</em>
                </>
              )}
            </h1>
            <p>
              {en ? (
                <>
                  A cave house. A pool. Time for yourself.
                  <br />
                  Your little escape, far from the everyday.
                </>
              ) : (
                <>
                  Una casa cueva. Una piscina. Tiempo para ti.
                  <br />
                  Tu pequeño refugio, lejos de lo de siempre.
                </>
              )}
            </p>
            <button className="button cream" onClick={reserve}>
              {en ? "Find your three nights" : "Encuentra tus tres noches"}
              <ArrowUpRight size={18} />
            </button>
            <div className="hero-details">
              <span>
                <Check size={14} />
                {en ? "Entire home" : "La casa, solo para ti"}
              </span>
              <span>
                <Moon size={14} />
                {en ? "3-night stays" : "Estancias de 3 noches"}
              </span>
            </div>
          </div>
          <div className="hero-side-note">
            {en ? "LESS HURRY. MORE ISLAND." : "MENOS PRISA. MÁS ISLA."}
          </div>
          <a href="#la-casa" className="hero-scroll">
            <ArrowDown size={18} />
            <span>{en ? "Discover your hideaway" : "Descubre tu refugio"}</span>
          </a>
        </section>

        <section
          className="booking-strip"
          aria-label={en ? "Book your stay" : "Reserva tu estancia"}
        >
          <div className="booking-intro">
            <span className="eyebrow">
              {en ? "A LITTLE TIME FOR YOU" : "UNOS DÍAS PARA TI"}
            </span>
            <h2>{en ? "Your next pause." : "Tu próxima pausa."}</h2>
          </div>
          <button className="booking-field" onClick={reserve}>
            <CalendarDays size={21} />
            <span>
              <small>{en ? "ARRIVAL & DEPARTURE" : "LLEGADA Y SALIDA"}</small>
              <strong>{en ? "Choose your dates" : "Elige tus fechas"}</strong>
            </span>
            <ChevronDown size={14} />
          </button>
          <div className="booking-field duration">
            <Moon size={21} />
            <span>
              <small>{en ? "A PROPER ESCAPE" : "UNA ESCAPADA DE VERDAD"}</small>
              <strong>
                {en ? "3 nights, at your own pace" : "3 noches, a tu ritmo"}
              </strong>
            </span>
          </div>
          <button className="button primary" onClick={reserve}>
            {en ? "Check availability" : "Ver disponibilidad"}
            <ArrowRight size={18} />
          </button>
        </section>

        <div className="feature-line">
          <span>
            <Waves />
            {en ? "Your poolside moment" : "Tu momento de piscina"}
          </span>
          <span>
            <Mountain />
            {en ? "A home in the rock" : "Un hogar en la roca"}
          </span>
          <span>
            <Shell />
            {en ? "The spirit of the Camino" : "El espíritu del Camino"}
          </span>
          <span>
            <Heart />
            {en ? "Made for slowing down" : "Hecha para desconectar"}
          </span>
        </div>

        <section id="la-casa" className="house-section section-wrap">
          <div className="house-copy">
            <span className="eyebrow">
              <span className="tiny-line" />
              {en ? "A HOUSE WITH SOUL" : "UNA CASA CON ALMA"}
            </span>
            <h2>
              {en ? (
                <>
                  Inside the earth.
                  <br />
                  <em>Outside the ordinary.</em>
                </>
              ) : (
                <>
                  Dentro de la tierra.
                  <br />
                  <em>Fuera de lo común.</em>
                </>
              )}
            </h2>
            <p>
              {en
                ? "There is another way to discover Gran Canaria. Quieter, closer to nature, and with a little more time to simply be."
                : "Hay otra forma de descubrir Gran Canaria. Más tranquila, más cerca de la naturaleza y con un poquito más de tiempo para simplemente estar."}
            </p>
            <p>
              {en
                ? "In Gáldar, Villa Cuevita brings together the character of a cave house and the pleasure of a dip in the pool. Come for three nights. Leave with a different rhythm."
                : "En Gáldar, Villa Cuevita une el carácter de una casa cueva con el placer de un baño en la piscina. Ven tres noches. Vuelve con otro ritmo."}
            </p>
            <button className="text-link" onClick={() => setGalleryIndex(0)}>
              {en ? "Take a look inside" : "Asómate a la casa"}
              <ArrowUpRight size={19} />
            </button>
            <div className="house-signature">
              <span>cuevita</span>
              <small>
                {en
                  ? "Small moments. Great memories."
                  : "Pequeños momentos. Grandes recuerdos."}
              </small>
            </div>
          </div>
          <div className="house-images">
            <div className="interior-photo">
              <Image
                src={photos.pool}
                alt={
                  en
                    ? "Villa Cuevita swimming pool overlooking the coast"
                    : "Piscina de Villa Cuevita con vistas a la costa"
                }
                fill
                sizes="(max-width: 700px) 85vw, 35vw"
              />
              <span className="image-caption">
                {en
                  ? "A slower kind of living"
                  : "La vida, un poco más despacio"}
              </span>
            </div>
            <div className="pool-photo">
              <Image
                src={photos.night}
                alt={
                  en
                    ? "The illuminated terrace at night"
                    : "La terraza iluminada al anochecer"
                }
                fill
                sizes="(max-width: 700px) 50vw, 22vw"
              />
            </div>
            <div className="round-stamp">
              <Sun size={24} />
              <span>
                SLOW DAYS
                <br />
                ISLAND WAYS
              </span>
            </div>
          </div>
        </section>

        <InteriorCarousel en={en} onOpen={setGalleryIndex} />

        <section id="experiencia" className="experience-section">
          <div className="section-wrap">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  {en ? "NO PLANS REQUIRED" : "NO NECESITAS GRANDES PLANES"}
                </span>
                <h2>
                  {en ? (
                    <>
                      The luxury of <em>doing less.</em>
                    </>
                  ) : (
                    <>
                      El lujo de <em>no hacer tanto.</em>
                    </>
                  )}
                </h2>
              </div>
              <p>
                {en
                  ? "Three nights. A thousand little ways to enjoy them."
                  : "Tres noches. Mil pequeñas formas de disfrutarlas."}
              </p>
            </div>
            <div className="experience-grid">
              {[
                {
                  n: "01",
                  icon: Waves,
                  title: en ? "One more dip" : "Un baño más",
                  text: en
                    ? "Mornings by the pool. Afternoons without a clock. Your favourite kind of plan."
                    : "Mañanas junto a la piscina. Tardes sin mirar el reloj. Ese plan que nunca falla.",
                  cls: "water-card",
                },
                {
                  n: "02",
                  icon: Compass,
                  title: en ? "Take the scenic way" : "Piérdete un poquito",
                  text: en
                    ? "Discover Gáldar and the north of the island, one village and one landscape at a time."
                    : "Descubre Gáldar y el norte de la isla, de pueblo en pueblo y de paisaje en paisaje.",
                  cls: "earth-card",
                },
                {
                  n: "03",
                  icon: Moon,
                  title: en ? "Let the day linger" : "Alarga la sobremesa",
                  text: en
                    ? "A good conversation, something local on the table, and nowhere else you need to be."
                    : "Una buena conversación, algo de la tierra en la mesa y ningún otro lugar al que llegar.",
                  cls: "night-card",
                },
              ].map((item) => (
                <article className={`experience-card ${item.cls}`} key={item.n}>
                  <div className="card-top">
                    <item.icon size={29} strokeWidth={1.25} />
                    <span>{item.n}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="el-camino" className="camino-section section-wrap">
          <div className="camino-image">
            <Image
              src={photos.hero}
              alt={
                en
                  ? "The mountains around the terrace at Villa Cuevita"
                  : "Las montañas que rodean la terraza de Villa Cuevita"
              }
              fill
              sizes="(max-width: 700px) 100vw, 50vw"
            />
            <span className="camino-image-label">
              <Shell size={22} />
              {en
                ? "EVERY JOURNEY NEEDS A PAUSE"
                : "TODO CAMINO MERECE UNA PAUSA"}
            </span>
            <small>
              {en
                ? "The surroundings of Villa Cuevita"
                : "El entorno de Villa Cuevita"}
            </small>
          </div>
          <div className="camino-copy">
            <span className="eyebrow">
              <Shell size={17} />
              CAMINO DE SANTIAGO · GRAN CANARIA
            </span>
            <h2>
              {en ? (
                <>
                  The path brings you.
                  <br />
                  <em>The calm stays with you.</em>
                </>
              ) : (
                <>
                  El camino te trae.
                  <br />
                  <em>La calma se queda.</em>
                </>
              )}
            </h2>
            <p>
              {en
                ? "Did you know Gran Canaria has its own Camino de Santiago? The island route reaches the church of Santiago de los Caballeros, in Gáldar."
                : "¿Sabías que Gran Canaria tiene su propio Camino de Santiago? La ruta insular llega hasta el templo de Santiago de los Caballeros, en Gáldar."}
            </p>
            <p>
              {en
                ? "Make your time here a chance to explore the north, walk a little further, and give yourself a well-earned rest."
                : "Haz de tu estancia una oportunidad para conocer el norte, caminar un poco más y regalarte un descanso merecido."}
            </p>
            <a
              href="https://visitgaldar.es/elcamino"
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              {en ? "Explore the official route" : "Descubre la ruta oficial"}
              <ArrowUpRight size={18} />
            </a>
            <div className="camino-footnote">
              <MapPin size={16} />
              <span>
                {en
                  ? "Gáldar, in the north of Gran Canaria"
                  : "Gáldar, al norte de Gran Canaria"}
              </span>
            </div>
          </div>
        </section>

        <section id="preguntas" className="faq-section section-wrap">
          <div>
            <span className="eyebrow">
              {en ? "A FEW HELPFUL DETAILS" : "PARA VENIR CON TODO CLARO"}
            </span>
            <h2>
              {en ? (
                <>
                  Before you
                  <br />
                  <em>switch off.</em>
                </>
              ) : (
                <>
                  Antes de
                  <br />
                  <em>desconectar.</em>
                </>
              )}
            </h2>
            <p>
              {en
                ? "Less wondering. More looking forward to it."
                : "Menos dudas. Más ganas de venir."}
            </p>
          </div>
          <div className="faq-list">
            {[
              [
                en ? "How long can I stay?" : "¿Cuántas noches puedo reservar?",
                en
                  ? "For now, every booking is for exactly three consecutive nights. Choose an available arrival date and departure is calculated automatically."
                  : "De momento, todas las reservas son de exactamente tres noches consecutivas. Elige una llegada disponible y calculamos la salida automáticamente.",
              ],
              [
                en
                  ? "Is the house just for us?"
                  : "¿La casa es solo para nosotros?",
                en
                  ? "The booking is for the entire house. Final capacity and the full list of facilities will be confirmed before live bookings open."
                  : "La reserva es de la casa completa. La capacidad definitiva y el listado completo de equipamiento se confirmarán antes de abrir las reservas reales.",
              ],
              [
                en ? "Where is Villa Cuevita?" : "¿Dónde está Villa Cuevita?",
                en
                  ? "In the municipality of Gáldar, in the north of Gran Canaria. We are preparing the exact location and arrival directions."
                  : "En el municipio de Gáldar, en el norte de Gran Canaria. Estamos preparando la ubicación exacta y las indicaciones para llegar.",
              ],
              [
                en
                  ? "How do booking and payment work?"
                  : "¿Cómo funcionan la reserva y el pago?",
                en
                  ? "Choose three available nights, enter your details and continue to secure payment. This preview does not take payments. Cancellation terms will be available before live booking opens."
                  : "Elige tres noches disponibles, rellena tus datos y continúa al pago seguro. Esta versión de demostración no admite cobros. Las condiciones de cancelación estarán disponibles antes de abrir las reservas.",
              ],
            ].map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  {q}
                  <span>+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="closing">
          <Sun size={34} strokeWidth={1} />
          <span className="eyebrow">
            {en ? "YOUR ISLAND MOMENT" : "TU MOMENTO EN LA ISLA"}
          </span>
          <h2>
            {en ? (
              <>
                Do a little less.
                <br />
                <em>Feel a little more.</em>
              </>
            ) : (
              <>
                Haz un poco menos.
                <br />
                <em>Siente un poco más.</em>
              </>
            )}
          </h2>
          <button className="button cream" onClick={reserve}>
            {en ? "Find my three nights" : "Quiero mis tres noches"}
            <ArrowUpRight size={18} />
          </button>
          <p>
            {en
              ? "Gáldar · Gran Canaria · Just for you"
              : "Gáldar · Gran Canaria · Solo para ti"}
          </p>
        </section>
      </main>
      <footer>
        <div className="footer-main">
          <Brand />
          <p>
            {en
              ? "A little hideaway, a different rhythm."
              : "Un pequeño refugio, otro ritmo."}
          </p>
          <a href="/admin" className="admin-link">
            {en ? "Owner access" : "Acceso propietaria"}
            <ArrowUpRight size={13} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Villa Cuevita</span>
          <div>
            <a href="/privacidad">{en ? "Privacy" : "Privacidad"}</a>
            <a href="/condiciones">
              {en ? "Booking terms" : "Condiciones de reserva"}
            </a>
          </div>
          <span>
            Hecho con calma, en Canarias <Sun size={12} />
          </span>
        </div>
        {!live && (
          <p className="preview-disclaimer">
            {en
              ? "Design preview. Provisional name and sample pricing. Property details must be confirmed before booking opens."
              : "Vista previa de diseño. Nombre provisional y precio de ejemplo. Datos del alojamiento pendientes de confirmar antes de abrir reservas."}
          </p>
        )}
      </footer>
      {booking && (
        <Booking
          lang={lang}
          live={live}
          price={price}
          onClose={() => setBooking(false)}
        />
      )}
      {galleryIndex !== null && (
        <Gallery
          en={en}
          initialIndex={galleryIndex}
          onClose={() => setGalleryIndex(null)}
        />
      )}
    </div>
  );
}
