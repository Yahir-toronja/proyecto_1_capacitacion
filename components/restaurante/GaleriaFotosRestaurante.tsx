"use client";

import * as React from "react";
import Image from "next/image";

interface GaleriaFotosRestauranteProps {
  fotos: string[];
  nombre: string;
}

export function GaleriaFotosRestaurante({
  fotos,
  nombre,
}: GaleriaFotosRestauranteProps) {
  if (!fotos || fotos.length === 0) return null;

  // Mostrar máximo 5 fotos en el grid, el resto como "+N más"
  const fotosVisibles = fotos.slice(0, 5);
  const fotosRestantes = fotos.length - fotosVisibles.length;

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-xl font-black text-gray-900">
          {fotos.length} fotos
        </h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Explora fotos de {nombre}.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 auto-rows-[180px]">
        {/* Primera foto grande (ocupa 2 filas) */}
        <div className="row-span-2 relative rounded-lg overflow-hidden bg-gray-100 group">
          <Image
            src={fotosVisibles[0]}
            alt={`${nombre} foto 1`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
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
