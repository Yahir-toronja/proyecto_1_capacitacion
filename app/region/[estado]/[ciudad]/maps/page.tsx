"use client";

import { use } from "react";
import * as React from "react";
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
  MarkerPopup,
} from "@/components/ui/map";
import { MapPin } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  parsearSucursales,
  MOCK_SUCURSALES,
  SucursalMock,
} from "@/lib/mock-data";
import { getNearestTime } from "@/components/compartidos/heroSection";
import { FiltrosMapa } from "@/components/mapa/FiltrosMapa";
import { TarjetaRestauranteMapa } from "@/components/mapa/TarjetaRestauranteMapa";
import { PopupContenidoRestaurante } from "@/components/mapa/PopupContenidoRestaurante";

// Helper para convertir el slug de la URL a texto legible
function slugToName(slug: string): string {
  return decodeURIComponent(slug).replace(/-/g, " ");
}

export default function MapsRestaurante({
  params,
}: {
  params: Promise<{ estado: string; ciudad: string }>;
}) {
  const { estado: estadoSlug, ciudad: ciudadSlug } = use(params);
  const estadoNombre = slugToName(estadoSlug);
  const ciudadNombre = slugToName(ciudadSlug);

  // Intentamos cargar de Convex, si está cargando o vacío, usamos los mocks de respaldo
  const restaurantesRaw = useQuery(api.sucursales.listarConCalificacion);
  const sucursalesValidadas = React.useMemo(() => {
    const datosBase =
      restaurantesRaw && restaurantesRaw.length > 0
        ? restaurantesRaw
        : MOCK_SUCURSALES;
    return parsearSucursales(datosBase);
  }, [restaurantesRaw]);

  // Estados para los filtros interactivos
  const [tipoComida, setTipoComida] = React.useState<string>("");
  const [precioFiltro, setPrecioFiltro] = React.useState<string>("");
  const [personas, setPersonas] = React.useState<string>("2 personas");
  const [seleccionPin, setSeleccionPin] = React.useState<string | null>(null);

  // Filtros de fecha y hora
  const [fecha, setFecha] = React.useState<Date | undefined>(new Date());
  const [hora, setHora] = React.useState<string>(() => getNearestTime());

  // Helper para convertir hora a minutos
  const toMinutes = React.useCallback((timeStr: string): number => {
    const match = timeStr.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)$/i);
    if (!match) return -1;
    let h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const period = match[3].toLowerCase();
    if (period === "p.m." && h !== 12) h += 12;
    if (period === "a.m." && h === 12) h = 0;
    return h * 60 + m;
  }, []);

  // 1. Primer paso: Filtrar por ubicación geográfica de la URL (Estado y Ciudad)
  const sucursalesPorUbicacion = React.useMemo(() => {
    return sucursalesValidadas.filter((rest: SucursalMock) => {
      const estadoMatch = rest.estado
        .toLowerCase()
        .includes(estadoNombre.toLowerCase());
      const ciudadMatch = rest.ciudad
        .toLowerCase()
        .includes(ciudadNombre.toLowerCase());
      return estadoMatch && ciudadMatch;
    });
  }, [sucursalesValidadas, estadoNombre, ciudadNombre]);

  // Coordenadas del centro del mapa
  const [centroMapa, setCentroMapa] = React.useState<[number, number]>([
    -104.66, 24.02,
  ]);

  React.useEffect(() => {
    if (sucursalesPorUbicacion.length > 0) {
      // Si hay restaurantes, centramos en su ubicación promedio
      const total = sucursalesPorUbicacion.length;
      const sumaLat = sucursalesPorUbicacion.reduce(
        (sum: number, r: SucursalMock) => sum + r.ubicacion.lat,
        0,
      );
      const sumaLng = sucursalesPorUbicacion.reduce(
        (sum: number, r: SucursalMock) => sum + r.ubicacion.lng,
        0,
      );
      setTimeout(() => {
        setCentroMapa([sumaLng / total, sumaLat / total]);
      }, 0);
    } else {
      // Si no hay restaurantes, buscamos las coordenadas de la ciudad usando Nominatim (OSM)
      async function geocodificarCiudad() {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(ciudadNombre)},${encodeURIComponent(estadoNombre)},México&format=json&limit=1`,
          );
          const data = await response.json();
          if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            setCentroMapa([lon, lat]);
          }
        } catch (error) {
          console.error("Error geocodificando la ciudad:", error);
        }
      }
      geocodificarCiudad();
    }
  }, [sucursalesPorUbicacion, ciudadNombre, estadoNombre]);

  // Obtener opciones únicas de tipos de comida para el select del filtro
  const opcionesComida = React.useMemo(() => {
    const comidas = sucursalesPorUbicacion.map(
      (r: SucursalMock) => r.tipoDeComida,
    );
    return Array.from(new Set(comidas));
  }, [sucursalesPorUbicacion]);

  // Obtener opciones únicas de precios para el select del filtro
  const opcionesPrecios = React.useMemo(() => {
    const precios = sucursalesPorUbicacion
      .map((r: SucursalMock) => r.precios)
      .filter((p): p is string => !!p);
    return Array.from(new Set(precios));
  }, [sucursalesPorUbicacion]);

  // 2. Segundo paso: Aplicar los filtros interactivos seleccionados por el usuario
  const restaurantesFiltrados = React.useMemo(() => {
    const minutosSeleccionados = toMinutes(hora);

    return sucursalesPorUbicacion.filter((rest: SucursalMock) => {
      const matchComida = tipoComida ? rest.tipoDeComida === tipoComida : true;
      const matchPrecio = precioFiltro ? rest.precios === precioFiltro : true;
      if (!matchComida || !matchPrecio) return false;

      // Filtro por día de la semana
      if (fecha) {
        const diaSemana = fecha.getDay(); // 0 = Domingo, 1 = Lunes, etc.
        // La Cabrera y Kyoto cierran los Domingos
        if (
          diaSemana === 0 &&
          (rest.nombre.includes("Cabrera") || rest.nombre.includes("Kyoto"))
        )
          return false;
        // Osteria Bella Italia cierra los Lunes
        if (diaSemana === 1 && rest.nombre.includes("Osteria")) return false;
      }

      // Filtro por hora seleccionada
      if (hora && rest.horariosReserva && rest.horariosReserva.length > 0) {
        const tieneHorarioDisponible = rest.horariosReserva.some(
          (slot: string) => toMinutes(slot) >= minutosSeleccionados,
        );
        if (!tieneHorarioDisponible) return false;
      }

      return true;
    });
  }, [
    sucursalesPorUbicacion,
    tipoComida,
    precioFiltro,
    fecha,
    hora,
    toMinutes,
  ]);

  return (
    <div className="flex w-full h-[calc(100vh-80px)] overflow-hidden bg-white">
      {/* CONTENEDOR IZQUIERDO: Filtros + Lista (Hace scroll) */}
      <div className="w-[45%] overflow-y-auto p-6 flex flex-col gap-6 border-r border-gray-200">
        {/* Cabecera dinámica de ubicación */}
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Restaurantes cerca de {ciudadNombre}, {estadoNombre}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {restaurantesFiltrados.length} establecimientos encontrados
          </p>
        </div>

        {/* Fila de Filtros Selectores */}
        <FiltrosMapa
          personas={personas}
          setPersonas={setPersonas}
          fecha={fecha}
          setFecha={setFecha}
          hora={hora}
          setHora={setHora}
          tipoComida={tipoComida}
          setTipoComida={setTipoComida}
          precioFiltro={precioFiltro}
          setPrecioFiltro={setPrecioFiltro}
          opcionesComida={opcionesComida}
          opcionesPrecios={opcionesPrecios}
        />

        {/* LISTADO DE RESTAURANTES */}
        <div className="flex flex-col gap-6">
          {restaurantesFiltrados.length > 0 ? (
            restaurantesFiltrados.map((rest: SucursalMock) => (
              <TarjetaRestauranteMapa key={rest._id} restaurante={rest} />
            ))
          ) : (
            <div className="text-center py-12 text-gray-400 text-sm border border-dashed border-gray-200 rounded-lg">
              No hay restaurantes que coincidan con los filtros seleccionados.
            </div>
          )}
        </div>
      </div>

      {/* CONTENEDOR DERECHO: Mapa (Se queda fijo) */}
      <div
        className="w-[55%] bg-gray-100 relative h-full"
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (!target.closest(".maplibregl-marker, .maplibregl-popup")) {
            setSeleccionPin(null);
          }
        }}
      >
        <Map
          key={`${centroMapa[0]}-${centroMapa[1]}`}
          center={centroMapa}
          zoom={12}
          theme="light"
        >
          <MapControls
            position="top-right"
            showZoom
            showCompass
            showFullscreen
          />
          {restaurantesFiltrados.map((rest: SucursalMock) => {
            const dienteactivo = rest._id === seleccionPin;
            return (
              <MapMarker
                key={rest._id}
                longitude={rest.ubicacion.lng}
                latitude={rest.ubicacion.lat}
                onClick={() => {
                  setSeleccionPin(seleccionPin === rest._id ? null : rest._id);
                }}
              >
                <MarkerContent>
                  <div className=" ">
                    <MapPin
                      className={
                        dienteactivo
                          ? "stroke-black scale-125 drop-shadow-lg"
                          : "stroke-[#006847] hover:scale-110"
                      }
                      size={dienteactivo ? 48 : 40}
                    />
                  </div>
                </MarkerContent>
                <MarkerPopup className="p-3 bg-white w-[240px] sm:w-[280px] md:w-[350px] max-w-[90vw]">
                  <PopupContenidoRestaurante restaurante={rest} />
                </MarkerPopup>
              </MapMarker>
            );
          })}
        </Map>
      </div>
    </div>
  );
}
