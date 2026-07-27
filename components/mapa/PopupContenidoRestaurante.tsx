"use client";

import Image from "next/image";
import { Star } from "lucide-react";

import { SucursalMock } from "@/lib/mock-data";

interface PopupContenidoRestauranteProps {
  restaurante: SucursalMock;
}

export function PopupContenidoRestaurante({ restaurante }: PopupContenidoRestauranteProps) {
  return (
    <div>
      <div className="flex gap-3 items-start">
        <div className="w-20 h-20 bg-gray-100 relative overflow-hidden shrink-0 rounded-lg">
          {restaurante.fotos && restaurante.fotos.length > 0 && (
            <Image
              src={restaurante.fotos[0]}
              alt={restaurante.nombre}
              fill
              sizes="80px"
              className="object-cover"
            />
          )}
        </div>

        {/* Info del restaurante */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-base text-gray-900 truncate">
            {restaurante.nombre}
          </h3>
          <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
            <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
            <span className="font-bold text-gray-900">
              {restaurante.calificacion || "Nuevo"}
            </span>
          </div>
          <p className="text-xs text-gray-400 truncate mt-0.5">
            {restaurante.tipoDeComida} • {restaurante.precios}
          </p>
        </div>
      </div>

      {/* Botones de horarios abajo */}
      <div className="flex gap-1 mt-3 flex-wrap">
        {(restaurante.horariosReserva || ["", ""])
          .slice(0, 3)
          .map((hora: string, i: number) => (
            <button
              key={i}
              className="px-2 py-1 bg-[#da3743] hover:bg-[#b02a33] text-white text-xs font-semibold rounded"
            >
              {hora}
            </button>
          ))}
      </div>
    </div>
  );
}
