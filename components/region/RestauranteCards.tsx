"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, ChevronLeft, ChevronRight, UtensilsCrossed } from "lucide-react";
import { SucursalMock } from "@/lib/mock-data";

import { ModalFormularioReserva } from "./ModalFormularioReserva";

// Tarjeta individual de Restaurante (Sucursal)
export function RestaurantCard({
  sucursal,
  selectedTime,
  fecha,
}: {
  sucursal: SucursalMock;
  selectedTime?: string;
  fecha?: Date;
}) {
  const [slotSeleccionado, setSlotSeleccionado] = React.useState<string | null>(null);

  const estadoSlug = (sucursal.estado || "mexico").toLowerCase().replace(/\s+/g, "-");
  const ciudadSlug = (sucursal.ciudad || "cdmx").toLowerCase().replace(/\s+/g, "-");
  const restUrl = `/region/${estadoSlug}/${ciudadSlug}/restuarante/${sucursal._id}`;

  const tieneFotoReal = Boolean(sucursal.fotos && sucursal.fotos.length > 0);
  const imageUrl = tieneFotoReal ? sucursal.fotos![0] : "";

  const availableSlots = React.useMemo(() => {
    const fixed = sucursal.horariosReserva || [];
    if (!selectedTime) return fixed;

    function toMinutes(timeStr: string): number {
      const match = timeStr.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)?$/i);
      if (!match) return -1;
      let h = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      const period = match[3]?.toLowerCase();
      if (period === "p.m." && h !== 12) h += 12;
      if (period === "a.m." && h === 12) h = 0;
      return h * 60 + m;
    }

    const selectedMinutes = toMinutes(selectedTime);
    return fixed.filter((slot) => toMinutes(slot) >= selectedMinutes);
  }, [selectedTime, sucursal.horariosReserva]);

  const reservaLabel = React.useMemo(() => {
    if (!fecha) return "Reservar:";
    const today = new Date();
    if (fecha.toDateString() === today.toDateString()) return "Reservar hoy:";

    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    if (fecha.toDateString() === tomorrow.toDateString())
      return "Reservar mañana:";

    const months = [
      "ene",
      "feb",
      "mar",
      "abr",
      "may",
      "jun",
      "jul",
      "ago",
      "sep",
      "oct",
      "nov",
      "dic",
    ];
    return `Reservar ${fecha.getDate()} ${months[fecha.getMonth()]}:`;
  }, [fecha]);

  const totalResennasCount = (sucursal as unknown as { totalResennas?: number }).totalResennas;

  return (
    <>
      <div className="flex flex-col bg-white border border-gray-150 rounded-none overflow-hidden group shadow-sm hover:shadow-md transition-shadow w-[280px] shrink-0">
        <Link href={restUrl} className="relative h-44 w-full overflow-hidden bg-[#004d34] block">
          {tieneFotoReal ? (
            <Image
              src={imageUrl}
              alt={sucursal.nombre}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 280px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-white text-center space-y-1">
              <UtensilsCrossed className="w-8 h-8 text-emerald-300 mb-1" />
              <span className="font-bold text-xs truncate max-w-[90%]">{sucursal.nombre}</span>
              <span className="text-[10px] text-emerald-200">Sin foto de portada</span>
            </div>
          )}

          {sucursal.etiquetas && sucursal.etiquetas.length > 0 && (
            <span className="absolute top-3 left-3 bg-[#006847] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1">
              {sucursal.etiquetas[0]}
            </span>
          )}
        </Link>

        <div className="p-4 flex flex-col flex-1">
          <Link href={restUrl} className="block">
            <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-[#006847] transition-colors truncate">
              {sucursal.nombre}
            </h3>
          </Link>

          <div className="flex items-center gap-1.5 mt-1 text-sm">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400 shrink-0" />
            {sucursal.calificacion ? (
              <>
                <span className="font-bold text-gray-800">{sucursal.calificacion}</span>
                <span className="text-gray-400 text-xs">
                  ({totalResennasCount ?? 1} {totalResennasCount === 1 ? "reseña" : "reseñas"})
                </span>
              </>
            ) : (
              <span className="text-amber-800 bg-amber-50 border border-amber-200 text-[11px] font-semibold px-2 py-0.5 rounded">
                Nuevo (Sin reseñas aún)
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2 font-medium">
            <span className="truncate">{sucursal.tipoDeComida}</span>
            <span>•</span>
            <span className="text-gray-700 font-semibold">
              {sucursal.precios || "$$"}
            </span>
            <span>•</span>
            <span className="truncate">{sucursal.zona}</span>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400 mb-2">
              {reservaLabel}
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {availableSlots.map((time) => (
                <button
                  key={time}
                  type="button"
                  className="bg-gray-50 hover:bg-[#e8003d] hover:text-white border border-gray-200 hover:border-[#e8003d] text-gray-700 font-bold text-[11px] py-1.5 text-center transition-all cursor-pointer rounded-none"
                  onClick={() => setSlotSeleccionado(time)}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Formulario de Reservación */}
      {slotSeleccionado && (
        <ModalFormularioReserva
          sucursalId={sucursal._id}
          nombreSucursal={sucursal.nombre}
          direccionSucursal={sucursal.direccion}
          horaSeleccionada={slotSeleccionado}
          fechaSeleccionada={fecha || new Date()}
          onClose={() => setSlotSeleccionado(null)}
          onExito={(msg) => alert(msg)}
        />
      )}
    </>
  );
}

// Fila / Carrusel de Categoría
export function CategoryRow({
  title,
  subtitle,
  sucursales,
  selectedTime,
  fecha,
}: {
  title: string;
  subtitle?: string;
  sucursales: SucursalMock[];
  selectedTime?: string;
  fecha?: Date;
}) {
  const rowRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo =
        direction === "left"
          ? scrollLeft - clientWidth * 0.75
          : scrollLeft + clientWidth * 0.75;
      rowRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full py-8 border-b border-gray-100 last:border-0">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1 font-medium">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="p-2 border border-gray-200 hover:border-gray-450 hover:bg-gray-50 text-gray-600 transition-all cursor-pointer rounded-none"
            aria-label="Deslizar izquierda"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="p-2 border border-gray-200 hover:border-gray-450 hover:bg-gray-50 text-gray-600 transition-all cursor-pointer rounded-none"
            aria-label="Deslizar derecha"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={rowRef}
        className="flex gap-6 overflow-x-auto scroll-smooth pb-4 no-scrollbar snap-x snap-mandatory"
        style={{ scrollbarWidth: "none" }}
      >
        {sucursales.map((suc) => (
          <div key={suc._id} className="snap-start">
            <RestaurantCard
              sucursal={suc}
              selectedTime={selectedTime}
              fecha={fecha}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
