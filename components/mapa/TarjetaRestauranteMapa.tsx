"use client";

import Image from "next/image";
import { Star } from "lucide-react";

import { SucursalMock } from "@/lib/mock-data";

interface TarjetaRestauranteMapaProps {
  restaurante: SucursalMock;
}

export function TarjetaRestauranteMapa({ restaurante }: TarjetaRestauranteMapaProps) {
  const totalResennasCount = (restaurante as unknown as { totalResennas?: number }).totalResennas;

  return (
    <div className="flex gap-4 pb-6 border-b border-gray-100">
      {/* Imagen del restaurante */}
      <div className="w-48 h-32 bg-gray-200 rounded-lg flex-shrink-0 relative overflow-hidden">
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
      <div className="flex flex-col flex-1 justify-between min-w-0">
        <div>
          <h2 className="text-base font-bold text-gray-900 truncate">
            {restaurante.nombre}
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-gray-600 mt-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
            {restaurante.calificacion ? (
              <>
                <span className="font-bold text-gray-900 ml-0.5">
                  {restaurante.calificacion}
                </span>
                <span className="text-gray-400">
                  ({totalResennasCount ?? 1} {totalResennasCount === 1 ? "reseña" : "reseñas"})
                </span>
              </>
            ) : (
              <span className="text-amber-800 bg-amber-50 border border-amber-200 text-[10px] font-semibold px-1.5 py-0.5 rounded">
                Nuevo (Sin reseñas aún)
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600 mt-1">
            {restaurante.precios || "$$"} • {restaurante.tipoDeComida} •{" "}
            {restaurante.ciudad}
          </p>
        </div>

        {/* Botones de horarios */}
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {(restaurante.horariosReserva || ["14:00", "15:00", "19:00", "20:00"])
            .slice(0, 4)
            .map((hora: string, i: number) => (
              <button
                key={i}
                className="px-2.5 py-1 bg-[#da3743] hover:bg-[#b02a33] text-white text-xs font-semibold rounded transition-colors"
              >
                {hora}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
