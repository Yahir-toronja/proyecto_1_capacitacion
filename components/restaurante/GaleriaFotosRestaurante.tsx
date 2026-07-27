"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";

interface GaleriaFotosRestauranteProps {
  fotos?: string[];
  nombre: string;
}

export function GaleriaFotosRestaurante({
  fotos,
  nombre,
}: GaleriaFotosRestauranteProps) {
  if (!fotos || fotos.length === 0) {
    return (
      <div className="pt-4 border-t border-slate-100">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-2">
          <ImageOff className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-xs font-bold text-slate-700">Sin galería de fotos</p>
          <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
            {nombre} aún no ha publicado la galería de fotos de sus instalaciones.
          </p>
        </div>
      </div>
    );
  }

  // Mostrar máximo 5 fotos en el grid, el resto como "+N más"
  const fotosVisibles = fotos.slice(0, 5);
  const fotosRestantes = fotos.length - fotosVisibles.length;

  return (
    <div className="space-y-3 pt-4 border-t border-slate-100">
      <div>
        <h2 className="text-xl font-black text-gray-900">
          Galería de Fotografías ({fotos.length})
        </h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Fotografías publicadas por {nombre}.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 auto-rows-[180px]">
        {/* Primera foto grande (ocupa 2 filas) */}
        <div className="row-span-2 relative rounded-lg  bg-gray-100 group ">
          <Image
            src={fotosVisibles[0]}
            alt={`${nombre} foto 1`}
            fill
            unoptimized
            className="object-cover group-hover:scale-105 overflow-hidden transition-transform duration-500"
          />
        </div>

        {/* Fotos del grid derecho */}
        {fotosVisibles.slice(1).map((foto, idx) => {
          const esUltima = idx === fotosVisibles.length - 2 && fotosRestantes > 0;
          return (
            <div
              key={idx}
              className="relative rounded-lg overflow-hidden bg-gray-100 group cursor-pointer"
            >
              <Image
                src={foto}
                alt={`${nombre} foto ${idx + 2}`}
                fill
                unoptimized
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Overlay "+N más" en la última foto */}
              {esUltima && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white text-lg font-bold">
                    +{fotosRestantes} más
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
