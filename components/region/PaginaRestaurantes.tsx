"use client";

import * as React from "react";
import { CategoryRow } from "@/components/region/RestauranteCards";
import { Footer } from "@/components/compartidos/footer";
import { Navbar } from "@/components/compartidos/navbar";
import { MapPin } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { parsearSucursales } from "@/lib/mock-data";
import { HeroSection, getNearestTime } from "@/components/compartidos/heroSection";
import { getGeoCache, setGeoCache, isGeoDetected } from "@/lib/geo-cache";

// Convertidor de Slug a Nombre: "coahuila-de-zaragoza" → "Coahuila de Zaragoza"
function slugToName(slug?: string): string {
  if (!slug) return "";
  return decodeURIComponent(slug).replace(/-/g, " ");
}

function toMinutes(timeStr: string): number {
  const match = timeStr.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)$/i);
  if (!match) return -1;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const period = match[3].toLowerCase();
  if (period === "p.m." && h !== 12) h += 12;
  if (period === "a.m." && h === 12) h = 0;
  return h * 60 + m;
}

interface PaginaRestaurantesProps {
  estadoSlug?: string;
  ciudadSlug?: string;
}

export function PaginaRestaurantes({ estadoSlug, ciudadSlug }: PaginaRestaurantesProps) {
  const estadoNombre = React.useMemo(() => slugToName(estadoSlug), [estadoSlug]);
  const ciudadNombre = React.useMemo(() => slugToName(ciudadSlug), [ciudadSlug]);

  const [fecha, setFecha] = React.useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = React.useState(() => getNearestTime());
  const [selectedPeople, setSelectedPeople] = React.useState("2 personas");

  // Cargamos sucursales de Convex y las validamos con Zod
  const sucursalesRaw = useQuery(api.sucursales.listarConCalificacion);
  const sucursales = React.useMemo(() => parsearSucursales(sucursalesRaw), [sucursalesRaw]);

  // Inicializar estados
  const [ciudadDetectada, setCiudadDetectada] = React.useState<string>("");
  const [estadoDetectado, setEstadoDetectado] = React.useState<string>("");

  React.useEffect(() => {
    const cachedGeo = getGeoCache();
    if (cachedGeo.ciudad) setCiudadDetectada(cachedGeo.ciudad);
    if (cachedGeo.estado) setEstadoDetectado(cachedGeo.estado);
  }, []);

  // Detección silenciosa en segundo plano (solo si no hay caché ni URL)
  React.useEffect(() => {
    if (estadoSlug || ciudadSlug) return;
    if (isGeoDetected()) return;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(`/api/locations?lat=${latitude}&lon=${longitude}`);
            const data = await res.json();
            const c = data?.ciudad || "";
            const e = data?.estado || "";
            setGeoCache(c, e);
            if (c) setCiudadDetectada(c);
            if (e) setEstadoDetectado(e);
          } catch (err) {
            console.error("Geolocalización silenciosa:", err);
          }
        },
        () => setGeoCache("", ""),
        { timeout: 5000 }
      );
    }
  }, [estadoSlug, ciudadSlug]);

  const ciudadFinal = ciudadNombre || ciudadDetectada;
  const estadoFinal = estadoNombre || estadoDetectado;

  // Filtrar sucursales de forma unificada por región (si existe), día u hora
  const sucursalesFiltradas = React.useMemo(() => {
    const selectedMinutes = toMinutes(selectedTime);

    const porUbicacion = sucursales.filter((suc) => {
      if (ciudadFinal) {
        const ciudadMatch = suc.ciudad.toLowerCase().includes(ciudadFinal.toLowerCase()) ||
          suc.estado.toLowerCase().includes(ciudadFinal.toLowerCase());
        if (!ciudadMatch) return false;
      }
      if (estadoFinal && !ciudadFinal) {
        const estadoMatch = suc.estado.toLowerCase().includes(estadoFinal.toLowerCase());
        if (!estadoMatch) return false;
      }
      return true;
    });

    const base = (ciudadFinal || estadoFinal) ? porUbicacion : sucursales;

    return base.filter((suc) => {
      // 2. Filtro por día de la semana
      if (fecha) {
        const dayOfWeek = fecha.getDay();
        if (dayOfWeek === 0 && (suc.nombre.includes("Cabrera") || suc.nombre.includes("Kyoto"))) return false;
        if (dayOfWeek === 1 && suc.nombre.includes("Osteria")) return false;
      }

      // 3. Filtro por hora
      if (selectedTime && suc.horariosReserva && suc.horariosReserva.length > 0) {
        const hasSlot = suc.horariosReserva.some((slot) => toMinutes(slot) >= selectedMinutes);
        if (!hasSlot) return false;
      }

      return true;
    });
  }, [ciudadFinal, estadoFinal, fecha, selectedTime, sucursales]);

  const populares = sucursalesFiltradas.filter((s) => s.calificacion && s.calificacion >= 4.7);
  const romanticos = sucursalesFiltradas.filter(
    (s) => s.etiquetas?.includes("Romántico") || s.tipoDeComida === "Cortes de Carne"
  );
  const otros = sucursalesFiltradas.filter(
    (s) => !populares.includes(s) && !romanticos.includes(s)
  );

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <Navbar />
      <HeroSection
        fecha={fecha}
        setFecha={setFecha}
        selectedTime={selectedTime}
        setSelectedTime={setSelectedTime}
        selectedPeople={selectedPeople}
        setSelectedPeople={setSelectedPeople}
      />

      <main className="mx-auto w-full max-w-6xl px-6 py-12 space-y-12">
        {/* Cabecera dinámica de ubicación si hay región activa o detectada */}
        {(ciudadFinal || estadoFinal) && (
          <div className="flex items-center gap-2 text-sm text-gray-500 bg-white p-3 border border-gray-200 shadow-xs">
            <MapPin className="h-4 w-4 text-[#006847]" />
            <span>
              Restaurantes en{" "}
              <span className="font-bold text-gray-800">{ciudadFinal || estadoFinal}</span>
              {estadoFinal && ciudadFinal ? `, ${estadoFinal}` : ""}
            </span>
            <span className="ml-auto bg-emerald-50 text-[#006847] text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
              {sucursalesFiltradas.length} disponibles
            </span>
          </div>
        )}

        {sucursalesFiltradas.length === 0 && (
          <div className="py-8 text-center text-gray-400 border border-dashed border-gray-200">
            No hay restaurantes disponibles para el día u hora seleccionados.
          </div>
        )}

        {populares.length > 0 && (
          <CategoryRow
            title="Los más valorados"
            subtitle="Los restaurantes favoritos de la comunidad con las calificaciones más altas"
            sucursales={populares}
            selectedTime={selectedTime}
            fecha={fecha}
          />
        )}

        {romanticos.length > 0 && (
          <CategoryRow
            title="Para una ocasión especial"
            subtitle="Ambiente íntimo, cenas románticas y cortes de autor excepcionales"
            sucursales={romanticos}
            selectedTime={selectedTime}
            fecha={fecha}
          />
        )}

        {otros.length > 0 && (
          <CategoryRow
            title="Explora más opciones"
            subtitle="Descubre todos los restaurantes disponibles para ti"
            sucursales={otros}
            selectedTime={selectedTime}
            fecha={fecha}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
