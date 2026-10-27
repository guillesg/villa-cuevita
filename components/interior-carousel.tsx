"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { interiorPhotos } from "@/lib/photos";

export default function InteriorCarousel({
  en,
  onOpen,
}: {
  en: boolean;
  onOpen: (index: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const lang = en ? "en" : "es";
  const photo = interiorPhotos[index];
  const move = (direction: number) =>
    setIndex(
      (i) => (i + direction + interiorPhotos.length) % interiorPhotos.length,
    );

  return (
    <section className="interiors-section" id="interiores">
      <div className="section-wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {en ? "COME ON IN" : "PASA, ESTÁS EN CASA"}
            </span>
            <h2>
              {en ? (
                <>
                  Space to <em>share.</em>
                </>
              ) : (
                <>
                  Rincones para <em>compartir.</em>
                </>
              )}
            </h2>
          </div>
          <p>
            {en
              ? "Wood, warm light and time together. Take a look around."
              : "Madera, luz cálida y tiempo juntos. Descubre la casa por dentro."}
          </p>
        </div>
        <div
          className="interior-carousel"
          role="region"
          aria-roledescription={en ? "carousel" : "carrusel"}
          aria-label={en ? "House interiors" : "Interiores de la casa"}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              move(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
        >
          <div
            className="interior-stage"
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
              key={photo.src}
              src={photo.src}
              alt={photo.alt[lang]}
              fill
              sizes="(max-width: 700px) 86vw, 75vw"
              className="interior-slide"
            />
            <span className="interior-badge">
              {en ? "INSIDE CUEVITA" : "DENTRO DE CUEVITA"}
            </span>
            <button
              className="expand-photo"
              onClick={() => onOpen(index)}
              aria-label={
                en ? "Enlarge interior photo" : "Ampliar foto del interior"
              }
            >
              <Expand size={18} />
              <span>{en ? "Enlarge" : "Ampliar"}</span>
            </button>
          </div>
          <div className="interior-caption">
            <div aria-live="polite">
              <span className="slide-number">
                0{index + 1}
                <span> / 04</span>
              </span>
              <h3>{photo.title[lang]}</h3>
            </div>
            <div className="carousel-arrows">
              <button
                onClick={() => move(-1)}
                aria-label={en ? "Previous interior" : "Interior anterior"}
              >
                <ArrowLeft size={20} />
              </button>
              <button
                onClick={() => move(1)}
                aria-label={en ? "Next interior" : "Interior siguiente"}
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
          <div className="interior-thumbnails">
            {interiorPhotos.map((item, i) => (
              <button
                key={item.src}
                onClick={() => setIndex(i)}
                aria-pressed={index === i}
                aria-label={`${en ? "View interior" : "Ver interior"} ${i + 1}: ${item.title[lang]}`}
              >
                <span className="thumbnail-photo">
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="(max-width: 550px) 20vw, 160px"
                  />
                </span>
                <span className="thumbnail-caption">
                  0{i + 1}
                  <span>{item.title[lang]}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
