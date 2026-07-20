"use client";

import * as React from "react";
import {
  Map,
  MapMarker,
  MarkerContent,
} from "@/components/ui/map";
import {
  MapPin,
  Phone,
  Globe,
  Clock,
  Navigation,
} from "lucide-react";
import { SucursalMock } from "@/lib/mock-data";

interface MapaRestauranteProps {
  restaurante: SucursalMock;
}

export function MapaRestaurante({ restaurante }: MapaRestauranteProps) {
  const centro: [number, number] = [
    restaurante.ubicacion.lng,
    restaurante.ubicacion.lat,
  ];

  return (
    <div className="space-y-4 border-t border-gray-100 pt-6">
      {/* Mapa */}
      <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200">
        <Map center={centro} zoom={15} theme="light">
          <MapMarker
            longitude={restaurante.ubicacion.lng}
            latitude={restaurante.ubicacion.lat}
          >
            <MarkerContent>
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#da3743] border-2 border-white shadow-lg">
                <MapPin className="w-4 h-4 text-white" />
              </div>
            </MarkerContent>
          </MapMarker>
        </Map>
      </div>

      {/* Info de contacto */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-gray-900">
          {restaurante.nombre}
        </h3>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-start gap-2.5 text-gray-600">
            <MapPin className="w-4 h-4 text-[#006847] shrink-0 mt-0.5" />
            <span>{restaurante.direccion}</span>
          </div>

          {restaurante.telefono && (
            <div className="flex items-center gap-2.5 text-gray-600">
              <Phone className="w-4 h-4 text-[#006847] shrink-0" />
              <a
                href={`tel:${restaurante.telefono}`}
                className="hover:text-[#006847] transition-colors"
              >
                {restaurante.telefono}
              </a>
            </div>
          )}

          <div className="flex items-center gap-2.5 text-gray-600">
            <Clock className="w-4 h-4 text-[#006847] shrink-0" />
            <span>{restaurante.horarios}</span>
          </div>

          {restaurante.paginaWeb && (
            <div className="flex items-center gap-2.5 text-gray-600">
              <Globe className="w-4 h-4 text-[#006847] shrink-0" />
              <a
                href={restaurante.paginaWeb}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#006847] transition-colors underline"
              >
                {restaurante.paginaWeb}
              </a>
            </div>
          )}

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${restaurante.ubicacion.lat},${restaurante.ubicacion.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[#006847] font-semibold hover:underline mt-1"
          >
            <Navigation className="w-4 h-4" />
            Obtener direcciones
          </a>
        </div>
      </div>
    </div>
  );
}
