"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarOff,
  LockKeyhole,
  LogOut,
  Plus,
  Trash2,
} from "lucide-react";
import { Brand } from "./landing";
import Calendar from "./calendar";
import { addDays, formatDate, isDate, today } from "@/lib/dates";
type Stay = {
  id: string;
  start: string;
  end: string;
  kind: "block" | "booking";
  status: "confirmed" | "pending" | "blocked";
  note?: string;
  name?: string;
  email?: string;
  phone?: string;
  guests?: number;
};
const demoKey = "cuevita-demo-blocks";
export default function Admin({
  demo,
  authenticated,
  configured,
}: {
  demo: boolean;
  authenticated: boolean;
  configured: boolean;
}) {
  const [loggedIn, setLoggedIn] = useState(authenticated);
  const [stays, setStays] = useState<Stay[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [note, setNote] = useState("Uso personal");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  async function refresh() {
    const response = await fetch("/api/admin/stays", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setStays(data.stays);
  }
  useEffect(() => {
    if (!loggedIn) return;
    if (demo) {
      try {
        const value = JSON.parse(localStorage.getItem(demoKey) || "[]");
        if (Array.isArray(value))
          setStays(
            value.filter(
              (s: Stay) =>
                s.kind === "block" && isDate(s.start) && isDate(s.end),
            ),
          );
      } catch {
        setError("No se pudo leer la demostración guardada.");
      }
      setReady(true);
    } else if (loggedIn)
      refresh()
        .catch((e) => setError(e.message))
        .finally(() => setReady(true));
  }, [demo, loggedIn]);
  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const password = new FormData(event.currentTarget).get("password");
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setLoggedIn(true);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se ha podido iniciar sesión.",
      );
    } finally {
      setBusy(false);
    }
  }
  function saveDemo(next: Stay[]) {
    localStorage.setItem(demoKey, JSON.stringify(next));
    setStays(next);
  }
  async function addBlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (
        !isDate(start) ||
        !isDate(end) ||
        start < today() ||
        end <= start
      )
        throw new Error(
          "Elige una fecha de reapertura posterior al inicio del cierre.",
        );
      if (demo) {
        if (stays.some((s) => s.start < end && s.end > start))
          throw new Error("Estas fechas coinciden con otro bloqueo.");
        const block: Stay = {
          id: crypto.randomUUID(),
          start,
          end,
          note,
          kind: "block",
          status: "blocked",
        };
        saveDemo(
          [...stays, block].sort((a, b) => a.start.localeCompare(b.start)),
        );
      } else {
        const response = await fetch("/api/admin/stays", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ start, end, note }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        await refresh();
      }
      setStart("");
      setEnd("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se ha podido guardar.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    setBusy(true);
    setError("");
    try {
      if (demo) saveDemo(stays.filter((s) => s.id !== id));
      else {
        const response = await fetch("/api/admin/stays", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        if (!response.ok)
          throw new Error("No se ha podido liberar el bloqueo.");
        await refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }
  async function signOut() {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", { method: "DELETE" });
      if (!response.ok) throw new Error();
      setLoggedIn(false);
      setStays([]);
      setReady(false);
      setError("");
    } catch {
      setError("No se ha podido cerrar sesión.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <Brand />
        <a href="/">
          <ArrowLeft size={12} /> Volver a la web
        </a>
      </header>
      <main className="admin-content">
        <span className="eyebrow">EL RINCÓN DE LA PROPIETARIA</span>
        <h1>Tu casa, a tu ritmo.</h1>
        <p className="muted">
          Organiza las reservas y guarda unos días para disfrutar de tu refugio.
        </p>
        {demo && loggedIn && (
          <div className="demo-note">
            Panel de demostración. Los bloqueos se guardan solo en este
            navegador y se reflejan en el calendario de prueba de la web. No
            afectan a reservas reales. Para un panel privado compartido, conecta
            PostgreSQL y configura las credenciales del servidor.
          </div>
        )}
        {!loggedIn ? (
          <section className="admin-card admin-login">
            <LockKeyhole size={25} />
            <h2>Bienvenida a casa.</h2>
            <p className="muted">
              Introduce tu contraseña para gestionar la disponibilidad.
            </p>
            {!configured && (
              <div className="demo-note">
                El acceso privado todavía no está habilitado. Contacta con la
                persona que gestiona la web.
              </div>
            )}
            <form className="admin-form" onSubmit={signIn}>
              <label>
                Contraseña
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
              <button className="button primary" disabled={busy || !configured}>
                {busy ? "Entrando…" : "Entrar en mi panel"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <div className="admin-toolbar">
              <span className="status-pill">
                <CalendarOff size={13} />
                {stays.filter((s) => s.kind === "block").length} bloqueos ·{" "}
                {stays.filter((s) => s.kind === "booking").length} reservas
              </span>
              <button disabled={busy} className="back-link" onClick={signOut}>
                <LogOut size={15} />
                Cerrar sesión
              </button>
            </div>
            <div className="admin-grid">
              <section className="admin-card">
                <h2>Guárdate unos días.</h2>
                <p className="muted" role="status">
                  {!start ? "Selecciona el primer día de cierre." : !end ?
                    "Selecciona el día de reapertura. Para cerrar solo un día, vuelve a pulsar la misma fecha." :
                    "El día de reapertura queda libre de este bloqueo. Pulsa otra fecha para empezar de nuevo."}
                </p>
                {ready ? (
                  <Calendar
                    selected={start}
                    end={end}
                    onSelect={(day) => {
                      setError("");
                      if (!start || end || day < start) {
                        setStart(day);
                        setEnd("");
                      } else {
                        setEnd(day === start ? addDays(day, 1) : day);
                      }
                    }}
                    unavailable={[]}
                    stays={stays}
                    admin
                  />
                ) : (
                  <p role="status">Cargando calendario…</p>
                )}
                <form className="admin-form" onSubmit={addBlock}>
                  <div className="admin-form-row">
                    <label>
                      Inicio del cierre
                      <input
                        type="date"
                        value={start}
                        min={today()}
                        max="9999-12-30"
                        required
                        onChange={(e) => { setStart(e.target.value); setEnd(""); }}
                      />
                    </label>
                    <label>
                      Reapertura
                      <input
                        type="date"
                        value={end}
                        min={start ? addDays(start, 1) : today()}
                        max="9999-12-31"
                        required
                        onChange={(e) => setEnd(e.target.value)}
                      />
                    </label>
                  </div>
                  <label>
                    Motivo del bloqueo
                    <input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={200}
                      placeholder="Vacaciones, mantenimiento…"
                    />
                  </label>
                  <button disabled={busy || !ready || !start || !end || end <= start} className="button primary">
                    <Plus size={17} />
                    {busy ? "Guardando…" : "Bloquear estas fechas"}
                  </button>
                </form>
                <p className="secure-note">
                  Los bloqueos personales pueden durar lo que necesites. Las
                  reservas de clientes siempre son de tres noches.
                </p>
              </section>
              <section className="admin-card">
                <h2>En tu calendario.</h2>
                <div className="admin-list">
                  {!ready ? (
                    <p role="status">Cargando…</p>
                  ) : !stays.length ? (
                    <p className="muted">
                      Todavía no hay reservas ni bloqueos. Elige unos días para
                      probar el calendario.
                    </p>
                  ) : (
                    stays.map((stay) => (
                      <article className="admin-list-item" key={stay.id}>
                        <div>
                          <strong>
                            {formatDate(stay.start)} {stay.start.slice(0, 4)} → {formatDate(stay.end)} {stay.end.slice(0, 4)}
                          </strong>
                          <small>
                            {stay.kind === "block"
                              ? stay.note || "Uso personal"
                              : `${stay.name} · ${stay.status === "confirmed" ? "Confirmada" : "Pago pendiente"}`}
                          </small>
                          {stay.kind === "booking" && (
                            <>
                              <small>
                                {stay.email} · {stay.phone}
                              </small>
                              <small>{stay.guests} huéspedes</small>
                            </>
                          )}
                        </div>
                        {stay.kind === "block" && (
                          <button
                            className="icon-button"
                            disabled={busy}
                            onClick={() => remove(stay.id)}
                            aria-label={`Liberar fechas del ${formatDate(stay.start)}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        )}
                      </article>
                    ))
                  )}
                </div>
              </section>
            </div>
          </>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </main>
    </div>
  );
}
