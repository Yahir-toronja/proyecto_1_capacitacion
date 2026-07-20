"use client";

import * as React from "react";
import { Star, MapPin } from "lucide-react";
import { SucursalMock } from "@/lib/mock-data";

interface InfoRestauranteProps {
  restaurante: SucursalMock;
}

export function InfoRestaurante({ restaurante }: InfoRestauranteProps) {
  return (
    <div className="space-y-6">
      {/* Nombre */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">
          {restaurante.nombre}
        </h1>

        {/* Calificación y meta */}
        <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 flex-wrap">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-[#da3743] text-[#da3743]" />
            <span className="font-bold text-gray-900">
              {restaurante.calificacion || "Nuevo"}
            </span>
            <span className="text-gray-400">(100+ reseñas)</span>
          </div>
          <span className="text-gray-300">•</span>
          <span>{restaurante.tipoDeComida}</span>
          <span className="text-gray-300">•</span>
          <span className="font-semibold">{restaurante.precios || "$$"}</span>
        </div>

        {/* Ubicación */}
        <div className="flex items-center gap-1.5 mt-1.5 text-sm text-gray-500">
          <MapPin className="w-3.5 h-3.5 text-[#006847]" />
          <span>{restaurante.ciudad}, {restaurante.estado}</span>
        </div>
      </div>

      {/* Etiquetas / Chips */}
      {restaurante.etiquetas && restaurante.etiquetas.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-800 mb-2">
            Acerca de este restaurante
          </h3>
          <div className="flex flex-wrap gap-2">
            {restaurante.etiquetas.map((etiqueta) => (
              <span
                key={etiqueta}
                className="text-xs font-medium text-gray-600 border border-gray-200 rounded-full px-3.5 py-1.5 bg-gray-50/80 hover:bg-gray-100 transition-colors"
              >
                {etiqueta}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Descripción */}
      {restaurante.descripcion && (
        <div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {restaurante.descripcion}
          </p>
        </div>
      )}

      {/* Horarios del restaurante */}
      <div className="border-t border-gray-100 pt-5">
        <h3 className="text-sm font-bold text-gray-800 mb-2">Detalles</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-400 text-xs uppercase font-semibold tracking-wide">
              Horario
            </span>
            <p className="text-gray-700 font-medium mt-0.5">
              {restaurante.horarios}
            </p>
          </div>
          <div>
            <span className="text-gray-400 text-xs uppercase font-semibold tracking-wide">
              Capacidad
            </span>
            <p className="text-gray-700 font-medium mt-0.5">
              {restaurante.capacidad} personas
            </p>
          </div>
          {restaurante.telefono && (
            <div>
              <span className="text-gray-400 text-xs uppercase font-semibold tracking-wide">
                Teléfono
              </span>
              <p className="text-gray-700 font-medium mt-0.5">
                {restaurante.telefono}
              </p>
            </div>
          )}
          <div>
            <span className="text-gray-400 text-xs uppercase font-semibold tracking-wide">
              Zona
            </span>
            <p className="text-gray-700 font-medium mt-0.5">
              {restaurante.zona || "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
