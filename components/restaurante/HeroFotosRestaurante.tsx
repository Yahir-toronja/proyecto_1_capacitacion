"use client";

import * as React from "react";
import Image from "next/image";
import { Camera, UtensilsCrossed, Star, MapPin, DollarSign } from "lucide-react";

interface HeroFotosRestauranteProps {
  fotos?: string[];
  nombre: string;
  calificacion?: number | null;
  totalResennas?: number;
  tipoDeComida?: string;
  precios?: string;
  ciudad?: string;
}

export function HeroFotosRestaurante({
  fotos,
  nombre,
  calificacion,
  totalResennas,
  tipoDeComida,
  precios,
  ciudad,
}: HeroFotosRestauranteProps) {
  const tieneFotos = fotos && fotos.length > 0;

  if (!tieneFotos) {
    return (
      <div className="relative w-full bg-gradient-to-br from-[#003824] via-[#004d34] to-slate-900 border-b border-[#003824] text-white py-16 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-left max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30">
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>Establecimiento Oficial Verificado</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">{nombre}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-medium text-emerald-200">
              {tipoDeComida && <span>{tipoDeComida}</span>}
              {precios && <span>• {precios}</span>}
              {ciudad && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald-400" /> {ciudad}</span>}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center space-y-1">
            <span className="text-xs text-emerald-200 block font-semibold">Perfil del Establecimiento</span>
            <span className="text-xs text-white font-medium">Fotografías de instalaciones no publicadas aún</span>
          </div>
        </div>
      </div>
    );
  }

  const fotoPrincipal = fotos[0];
  const fotosSecundarias = fotos.slice(1, 4);

  return (
    <div className="relative w-full bg-slate-950 overflow-hidden">
      {/* Grid de Fotos Estilo OpenTable / Resy */}
      <div className="max-w-7xl mx-auto p-2 sm:p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 h-[340px] md:h-[420px] rounded-3xl overflow-hidden shadow-2xl relative group">
          {/* Foto Principal (Ocupa 3 o 2 columnas) */}
          <div
            className={`relative ${
              fotosSecundarias.length > 0 ? "md:col-span-3" : "md:col-span-4"
            } h-full overflow-hidden bg-slate-900`}
          >
            <Image
              src={fotoPrincipal}
              alt={`Fotografía principal de ${nombre}`}
              fill
              unoptimized
              className="object-cover group-hover:scale-103 transition-transform duration-700"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

            {/* Badges Flotantes sobre la Imagen Principal */}
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  {calificacion ? (
                    <span className="bg-[#da3743] text-white px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-md">
                      <Star className="w-3.5 h-3.5 fill-white" />
                      <span>{calificacion}</span>
                      <span className="font-normal opacity-90">({totalResennas ?? 1} reseñas)</span>
                    </span>
                  ) : (
                    <span className="bg-amber-500 text-slate-950 font-extrabold px-2.5 py-1 rounded-lg text-[11px]">
                      ★ Nuevo en la plataforma
                    </span>
                  )}

                  {tipoDeComida && (
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold border border-white/20">
                      {tipoDeComida}
                    </span>
                  )}

                  {precios && (
                    <span className="bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold border border-white/20">
                      {precios}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white drop-shadow-md">
                  {nombre}
                </h1>
              </div>
            </div>
          </div>

          {/* Fotos Secundarias en Columna Lateral (Si existen) */}
          {fotosSecundarias.length > 0 && (
            <div className="hidden md:flex flex-col gap-2 h-full">
              {fotosSecundarias.map((foto, idx) => (
                <div key={idx} className="relative flex-1 bg-slate-900 overflow-hidden">
                  <Image
                    src={foto}
                    alt={`Fotografía ${idx + 2} de ${nombre}`}
                    fill
                    unoptimized
                    className="object-cover hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/10 hover:bg-transparent transition-colors" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
