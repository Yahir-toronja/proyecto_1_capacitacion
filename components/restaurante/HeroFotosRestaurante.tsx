"use client";

import * as React from "react";
import Image from "next/image";
import { Camera } from "lucide-react";

interface HeroFotosRestauranteProps {
  fotos: string[];
  nombre: string;
}

export function HeroFotosRestaurante({ fotos, nombre }: HeroFotosRestauranteProps) {
  const fotoPrincipal = fotos[0] || "";

  return (
    <div className="relative w-full h-[420px] bg-gray-900 overflow-hidden group">
      {fotoPrincipal && (
        <Image
          src={fotoPrincipal}
          alt={`Foto principal de ${nombre}`}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-700"
          priority
        />
      )}
      {/* Gradiente oscuro inferior */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

      {/* Botón Ver Fotos */}
      {fotos.length > 1 && (
        <button
          type="button"
          className="absolute bottom-5 right-6 flex items-center gap-2 bg-white/90 backdrop-blur-sm text-gray-800 text-sm font-semibold px-4 py-2.5 rounded-lg shadow-lg hover:bg-white transition-colors cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          Ver todas las fotos ({fotos.length})
        </button>
      )}
    </div>
  );
}
