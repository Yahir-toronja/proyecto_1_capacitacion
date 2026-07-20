"use client";

import { use } from "react";
import * as React from "react";
import { parsearSucursales, MOCK_SUCURSALES, SucursalMock } from "@/lib/mock-data";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Footer } from "@/components/compartidos/footer";
import { HeroFotosRestaurante } from "@/components/restaurante/HeroFotosRestaurante";
import { InfoRestaurante } from "@/components/restaurante/InfoRestaurante";
import { SidebarReservacion } from "@/components/restaurante/SidebarReservacion";
import { GaleriaFotosRestaurante } from "@/components/restaurante/GaleriaFotosRestaurante";
import { MapaRestaurante } from "@/components/restaurante/MapaRestaurante";

export default function RestaurantePage({
  params,
}: {
  params: Promise<{ estado: string; ciudad: string; id: string }>;
}) {
  const { id } = use(params);

  // Cargar de Convex con fallback a mocks
  const restaurantesRaw = useQuery(api.sucursales.listarConCalificacion);
  const sucursales = React.useMemo(() => {
    const datosBase =
      restaurantesRaw && restaurantesRaw.length > 0
        ? restaurantesRaw
        : MOCK_SUCURSALES;
    return parsearSucursales(datosBase);
  }, [restaurantesRaw]);

  // Buscar el restaurante por ID
  const restaurante = React.useMemo(() => {
    return sucursales.find((suc: SucursalMock) => suc._id === id);
  }, [sucursales, id]);

  // Si no se encuentra, mostrar mensaje
  if (!restaurante) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-400 gap-4">
        <p className="text-xl font-semibold">Restaurante no encontrado</p>
        <p className="text-sm">
          El restaurante con ID &quot;{id}&quot; no existe en nuestros registros.
        </p>
      </div>
    );
  }

  const fotos = restaurante.fotos || [];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* HERO: Foto principal */}
      <HeroFotosRestaurante fotos={fotos} nombre={restaurante.nombre} />

      {/* CONTENIDO PRINCIPAL: 2 columnas */}
      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex gap-10">
          {/* COLUMNA IZQUIERDA: Info + Galería + Mapa */}
          <div className="flex-1 min-w-0 space-y-8">
            <InfoRestaurante restaurante={restaurante} />
            <GaleriaFotosRestaurante
              fotos={fotos}
              nombre={restaurante.nombre}
            />
            <MapaRestaurante restaurante={restaurante} />
          </div>

          {/* COLUMNA DERECHA: Sidebar de reservación (sticky) */}
          <div className="w-[340px] shrink-0 hidden lg:block">
            <SidebarReservacion restaurante={restaurante} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
