"use client";

import { use } from "react";
import * as React from "react";
import { parsearSucursales, SucursalMock } from "@/lib/mock-data";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Footer } from "@/components/compartidos/footer";
import { HeroFotosRestaurante } from "@/components/restaurante/HeroFotosRestaurante";
import { InfoRestaurante } from "@/components/restaurante/InfoRestaurante";
import { SidebarReservacion } from "@/components/restaurante/SidebarReservacion";
import { GaleriaFotosRestaurante } from "@/components/restaurante/GaleriaFotosRestaurante";
import { MapaRestaurante } from "@/components/restaurante/MapaRestaurante";
import { NavTabsRestaurante } from "@/components/restaurante/NavTabsRestaurante";
import { SeccionMenuDigital } from "@/components/restaurante/SeccionMenuDigital";
import { SeccionResennasRestaurante } from "@/components/restaurante/SeccionResennasRestaurante";
import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";

export default function RestaurantePage({
  params,
}: {
  params: Promise<{ estado: string; ciudad: string; id: string }>;
}) {
  const { id } = use(params);

  // Cargar de la base de datos de Convex
  const restaurantesRaw = useQuery(api.sucursales.listarConCalificacion);

  const sucursales = React.useMemo(() => {
    return parsearSucursales(restaurantesRaw || []);
  }, [restaurantesRaw]);

  // Buscar el restaurante por ID real
  const restaurante = React.useMemo(() => {
    return sucursales.find((suc: SucursalMock) => suc._id === id);
  }, [sucursales, id]);

  // Mientras cargan los datos de Convex
  if (restaurantesRaw === undefined) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500 gap-3">
        <div className="w-8 h-8 border-4 border-[#006847] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold">Cargando información oficial de la sucursal...</p>
      </div>
    );
  }

  // Si no existe la sucursal real
  if (!restaurante) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-slate-700 p-6 space-y-4 text-center">
        <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
          <Store className="w-7 h-7 text-slate-400" />
        </div>
        <div className="space-y-1 max-w-md">
          <h1 className="text-xl font-bold text-slate-900">Establecimiento no encontrado</h1>
          <p className="text-xs text-slate-500">
            La sucursal solicitada no está registrada en el sistema o ha sido desincorporada.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Restaurantes
        </Link>
      </div>
    );
  }

  const fotos = restaurante.fotos || [];
  const totalResennas = (restaurante as unknown as { totalResennas?: number }).totalResennas;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/50">
      {/* HERO: Grid de Fotos y Badges Estilo OpenTable */}
      <HeroFotosRestaurante
        fotos={fotos}
        nombre={restaurante.nombre}
        calificacion={restaurante.calificacion}
        totalResennas={totalResennas}
        tipoDeComida={restaurante.tipoDeComida}
        precios={restaurante.precios}
        ciudad={restaurante.ciudad}
      />

      {/* BARRA PEGAJOSA (Sticky Sub-Nav Tabs) */}
      <NavTabsRestaurante />

      {/* CONTENIDO PRINCIPAL: 2 columnas */}
      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* COLUMNA IZQUIERDA: Info + Menú + Fotos + Reseñas + Mapa */}
          <div className="flex-1 min-w-0 space-y-12">
            <div id="info">
              <InfoRestaurante restaurante={restaurante} />
            </div>

            <SeccionMenuDigital sucursalId={restaurante._id} />

            <div id="fotos">
              <GaleriaFotosRestaurante
                fotos={fotos}
                nombre={restaurante.nombre}
              />
            </div>

            <SeccionResennasRestaurante
              sucursalId={restaurante._id}
              nombreSucursal={restaurante.nombre}
            />

            <div id="mapa">
              <MapaRestaurante restaurante={restaurante} />
            </div>
          </div>

          {/* COLUMNA DERECHA: Sidebar de reservación flotante (OpenTable / Resy Widget) */}
          <div className="w-full lg:w-[360px] shrink-0">
            <SidebarReservacion restaurante={restaurante} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
