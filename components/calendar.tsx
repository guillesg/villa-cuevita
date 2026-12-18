"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  addDays,
  canBook,
  dateKey,
  formatDate,
  parseDate,
  today,
} from "@/lib/dates";
type Props = {
  selected: string;
  onSelect: (day: string) => void;
  unavailable: string[];
  lang?: "es" | "en";
  admin?: boolean;
  stays?: { start: string; end: string }[];
  end?: string;
};
export default function Calendar({
  selected,
  onSelect,
  unavailable,
  lang = "es",
  admin = false,
  stays = [],
  end,
}: Props) {
  const [month, setMonth] = useState(() => {
    const d = parseDate(selected || today());
    return new Date(d.getFullYear(), d.getMonth(), 1, 12);
  });
  const offset = (month.getDay() + 6) % 7;
  const count = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const final = end || (selected ? addDays(selected, admin ? 1 : 3) : "");
  return (
    <div className="calendar">
      <div className="calendar-heading">
        <button
          type="button"
          className="icon-button"
          aria-label={lang === "es" ? "Mes anterior" : "Previous month"}
          disabled={dateKey(month).slice(0, 7) <= today().slice(0, 7)}
          onClick={() =>
            setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1, 12))
          }
        >
          <ChevronLeft size={18} />
        </button>
        <strong aria-live="polite">
          {month.toLocaleDateString(lang, { month: "long", year: "numeric" })}
        </strong>
        <button
          type="button"
          className="icon-button"
          aria-label={lang === "es" ? "Mes siguiente" : "Next month"}
          disabled={
            dateKey(month).slice(0, 7) >= (admin ? "9999-12" : addDays(today(), 365).slice(0, 7))
          }
          onClick={() =>
            setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1, 12))
          }
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="calendar-grid">
        {(lang === "es"
          ? ["L", "M", "X", "J", "V", "S", "D"]
          : ["M", "T", "W", "T", "F", "S", "S"]
        ).map((d, i) => (
          <span className="weekday" key={i}>
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const key = dateKey(
            new Date(month.getFullYear(), month.getMonth(), i + 1, 12),
          );
          const blocked = admin
            ? stays.some(s => s.start <= key && key < s.end)
            : unavailable.includes(key);
          const disabled =
            key < today() ||
            (admin
              ? (blocked || key === "9999-12-31") && !(selected && !end && key > selected)
              : !canBook(key, unavailable));
          const inRange = !blocked && selected && key >= selected && key < final;
          return (
            <button
              type="button"
              key={key}
              disabled={disabled}
              aria-label={`${formatDate(key, lang)}${blocked ? (lang === "es" ? ", ocupado" : ", unavailable") : ""}`}
              aria-pressed={!!inRange}
              onClick={() => onSelect(key)}
              className={`day ${blocked ? "blocked" : ""} ${inRange ? "in-range" : ""} ${key === selected ? "range-start" : ""} ${key === today() ? "today" : ""}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span>
          <i />
          {lang === "es" ? "Disponible" : "Available"}
        </span>
        <span>
          <i className="occupied" />
          {lang === "es" ? "No disponible" : "Unavailable"}
        </span>
        <span>
          <i className="chosen" />
          {admin ? "Cierre" : lang === "es" ? "Tu estancia" : "Your stay"}
        </span>
      </div>
    </div>
  );
}
