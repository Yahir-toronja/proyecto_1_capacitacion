"use client";

import { use } from "react";
import * as React from "react";
import { CategoryRow } from "@/components/region/RestauranteCards";
import { Footer } from "@/components/compartidos/footer";
import { MapPin } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { parsearSucursales } from "@/lib/mock-data";
import { HeroSection, getNearestTime } from "@/components/compartidos/heroSection";

// Slugifica un string: "Coahuila de Zaragoza" → "coahuila-de-zaragoza"
function slugToName(slug: string): string {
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

export default function RegionPage({
  params,
}: {
  params: Promise<{ estado: string; ciudad: string }>;
}) {
  const { estado: estadoSlug, ciudad: ciudadSlug } = use(params);

  const estadoNombre = slugToName(estadoSlug);
  const ciudadNombre = slugToName(ciudadSlug);

  const [fecha, setFecha] = React.useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = React.useState(() => getNearestTime());
  const [selectedPeople, setSelectedPeople] = React.useState("2 personas");

  // Cargamos sucursales de Convex y las validamos con Zod
  const sucursalesRaw = useQuery(api.sucursales.listarConCalificacion);
  const sucursales = React.useMemo(() => parsearSucursales(sucursalesRaw), [sucursalesRaw]);

  // Filtrar sucursales por estado + ciudad + hora + día
  const sucursalesFiltradas = React.useMemo(() => {
    const selectedMinutes = toMinutes(selectedTime);

    return sucursales.filter((suc) => {
      // 1. Filtro de ubicación (estado y ciudad de la URL)
      const estadoMatch = suc.estado
        .toLowerCase()
        .includes(estadoNombre.toLowerCase());
      const ciudadMatch = suc.ciudad
        .toLowerCase()
        .includes(ciudadNombre.toLowerCase());
      if (!estadoMatch || !ciudadMatch) return false;

      // 2. Filtro por día
      if (fecha) {
        const dayOfWeek = fecha.getDay();
        if (dayOfWeek === 0 && (suc.nombre.includes("Cabrera") || suc.nombre.includes("Kyoto"))) return false;
        if (dayOfWeek === 1 && suc.nombre.includes("Osteria")) return false;
      }

      // 3. Filtro por hora: ocultar si ningún slot es >= hora seleccionada
      if (selectedTime && suc.horariosReserva && suc.horariosReserva.length > 0) {
        const hasSlot = suc.horariosReserva.some(
          (slot) => toMinutes(slot) >= selectedMinutes
        );
        if (!hasSlot) return false;
      }

      return true;
    });
  }, [estadoNombre, ciudadNombre, fecha, selectedTime]);

  const populares = sucursalesFiltradas.filter(
    (s) => s.calificacion && s.calificacion >= 4.7
  );
  const romanticos = sucursalesFiltradas.filter(
    (s) => s.etiquetas?.includes("Romántico") || s.tipoDeComida === "Cortes de Carne"
  );

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <HeroSection
        fecha={fecha}
        setFecha={setFecha}
        selectedTime={selectedTime}
        setSelectedTime={setSelectedTime}
        selectedPeople={selectedPeople}
        setSelectedPeople={setSelectedPeople}
      />

      <main className="mx-auto w-full max-w-6xl px-6 py-12 space-y-12">
        {/* Cabecera de ubicación */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin className="h-4 w-4 text-[#006847]" />
          <span>
            Restaurantes en{" "}
            <span className="font-bold text-gray-800">{ciudadNombre}</span>
            {", "}
            <span className="text-gray-600">{estadoNombre}</span>
          </span>
          <span className="ml-2 bg-gray-100 text-gray-500 text-xs font-semibold px-2 py-0.5 rounded-full">
            {sucursalesFiltradas.length} encontrados
          </span>
        </div>

        {populares.length > 0 ? (
          <CategoryRow
            title="Los más valorados"
            subtitle="Los restaurantes favoritos de la comunidad con las calificaciones más altas"
            sucursales={populares}
            selectedTime={selectedTime}
            fecha={fecha}
          />
        ) : (
          <div className="py-8 text-center text-gray-400 border border-dashed border-gray-200">
            No hay restaurantes disponibles para la ubicación, día u hora seleccionados.
          </div>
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
      </main>
      <Footer />
    </div>
  );
}
