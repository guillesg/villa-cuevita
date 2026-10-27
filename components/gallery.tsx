"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { housePhotos } from "@/lib/photos";

export default function Gallery({
  en,
  onClose,
  initialIndex = 0,
}: {
  en: boolean;
  onClose: () => void;
  initialIndex?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const lang = en ? "en" : "es";
  const current = housePhotos[index];
  const move = (direction: number) =>
    setIndex((i) => (i + direction + housePhotos.length) % housePhotos.length);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    ref.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="gallery-dialog"
      onCancel={onClose}
      aria-label={en ? "House gallery" : "Galería de la casa"}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="gallery-overlay">
        <div className="gallery-topline">
          <span className="eyebrow">
            VILLA CUEVITA ·{" "}
            {en ? "THE HOUSE IN PICTURES" : "LA CASA EN IMÁGENES"}
          </span>
          <button
            className="gallery-close icon-button"
            onClick={onClose}
            aria-label={en ? "Close gallery" : "Cerrar galería"}
          >
            <X />
          </button>
        </div>
        <div className="gallery-stage">
          <button
            className="gallery-arrow"
            aria-label={en ? "Previous photo" : "Foto anterior"}
            onClick={() => move(-1)}
          >
            <ArrowLeft size={22} />
          </button>
          <div
            className="gallery-image"
            onTouchStart={(e) => {
              touch.current = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
              };
            }}
            onTouchEnd={(e) => {
              if (!touch.current) return;
              const dx = e.changedTouches[0].clientX - touch.current.x;
              const dy = e.changedTouches[0].clientY - touch.current.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy))
                move(dx < 0 ? 1 : -1);
              touch.current = null;
            }}
          >
            <Image
              src={current.src}
              alt={current.alt[lang]}
              fill
              sizes="(max-width: 700px) 95vw, 80vw"
            />
          </div>
          <button
            className="gallery-arrow"
            aria-label={en ? "Next photo" : "Foto siguiente"}
            onClick={() => move(1)}
          >
            <ArrowRight size={22} />
          </button>
        </div>
        <div className="gallery-caption" aria-live="polite">
          <span>{current.title[lang]}</span>
          <small>
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(housePhotos.length).padStart(2, "0")}
          </small>
        </div>
        <div className="gallery-controls">
          {housePhotos.map((photo, i) => (
            <button
              key={photo.src}
              aria-label={`${en ? "View image" : "Ver imagen"} ${i + 1}: ${photo.title[lang]}`}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <Image src={photo.src} alt="" fill sizes="70px" />
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
