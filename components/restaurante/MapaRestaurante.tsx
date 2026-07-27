"use client";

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
  const lat = restaurante.ubicacion?.lat;
  const lng = restaurante.ubicacion?.lng;

  // Verificamos si existen coordenadas válidas asignadas a la sucursal
  const tieneCoordenadasValidas =
    typeof lat === "number" &&
    typeof lng === "number" &&
    lat !== 0 &&
    lng !== 0;

  const centro: [number, number] = tieneCoordenadasValidas ? [lng, lat] : [0, 0];

  const queryDireccionGoogle = encodeURIComponent(
    `${restaurante.nombre} ${restaurante.direccion} ${restaurante.ciudad} ${restaurante.estado}`
  );

  return (
    <div className="space-y-4 border-t border-gray-100 pt-6">
      <div>
        <h2 className="text-xl font-black text-gray-900">Ubicación y Contacto</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          {restaurante.direccion}, {restaurante.ciudad}, {restaurante.estado}
        </p>
      </div>

      {/* Solo mostramos el mapa si la sucursal ha configurado coordenadas reales en su registro */}
      {tieneCoordenadasValidas ? (
        <div className="w-full h-[260px] rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative">
          <Map center={centro} zoom={15} theme="light">
            <MapMarker longitude={lng} latitude={lat}>
              <MarkerContent>
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-[#006847] border-2 border-white shadow-xl animate-bounce">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
              </MarkerContent>
            </MapMarker>
          </Map>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-slate-700 font-bold text-xs">
            <MapPin className="w-4 h-4 text-[#006847]" />
            <span>Dirección Física Registrada</span>
          </div>
          <p className="text-xs text-slate-600">
            {restaurante.direccion}, {restaurante.ciudad}, {restaurante.estado}, C.P. {restaurante.postal}
          </p>
          <p className="text-[11px] text-slate-400 italic">
            El mapa interactivo se activará en cuanto el establecimiento configure su geolocalización en coordenadas GPS.
          </p>
        </div>
      )}

      {/* Información oficial de contacto de la sucursal */}
      <div className="space-y-3 pt-2">
        <h3 className="text-base font-bold text-gray-900">
          {restaurante.nombre}
        </h3>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-start gap-2.5 text-gray-700 font-medium">
            <MapPin className="w-4 h-4 text-[#006847] shrink-0 mt-0.5" />
            <span>
              {restaurante.direccion}, {restaurante.ciudad}, {restaurante.estado}, {restaurante.pais} C.P. {restaurante.postal}
            </span>
          </div>

          {restaurante.telefono && (
            <div className="flex items-center gap-2.5 text-gray-700">
              <Phone className="w-4 h-4 text-[#006847] shrink-0" />
              <a
                href={`tel:${restaurante.telefono}`}
                className="hover:text-[#006847] transition-colors font-semibold"
              >
                {restaurante.telefono}
              </a>
            </div>
          )}

          <div className="flex items-center gap-2.5 text-gray-700">
            <Clock className="w-4 h-4 text-[#006847] shrink-0" />
            <span>{restaurante.horarios}</span>
          </div>

          {restaurante.paginaWeb && (
            <div className="flex items-center gap-2.5 text-gray-700">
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
            href={`https://www.google.com/maps/search/?api=1&query=${queryDireccionGoogle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[#006847] font-bold hover:underline pt-1 text-xs"
          >
            <Navigation className="w-4 h-4" />
            Abrir dirección exacta en Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}
