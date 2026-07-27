"use client";

import React, { useState } from "react";
import { Info, BookOpen, Camera, Star, MapPin } from "lucide-react";

export function NavTabsRestaurante() {
  const [tabActiva, setTabActiva] = useState("info");

  function scrollToSection(id: string) {
    setTabActiva(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  return (
    <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-6xl mx-auto px-6 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => scrollToSection("info")}
          className={`py-3.5 px-4 text-xs font-extrabold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            tabActiva === "info"
              ? "border-[#da3743] text-[#da3743]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Info className="w-4 h-4" />
          <span>Información</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("menu")}
          className={`py-3.5 px-4 text-xs font-extrabold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            tabActiva === "menu"
              ? "border-[#da3743] text-[#da3743]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Menú Digital</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("fotos")}
          className={`py-3.5 px-4 text-xs font-extrabold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            tabActiva === "fotos"
              ? "border-[#da3743] text-[#da3743]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Galería de Fotos</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("resennas")}
          className={`py-3.5 px-4 text-xs font-extrabold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            tabActiva === "resennas"
              ? "border-[#da3743] text-[#da3743]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Star className="w-4 h-4" />
          <span>Reseñas y Opiniones</span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("mapa")}
          className={`py-3.5 px-4 text-xs font-extrabold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            tabActiva === "mapa"
              ? "border-[#da3743] text-[#da3743]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Ubicación y Mapa</span>
        </button>
      </div>
    </div>
  );
}
