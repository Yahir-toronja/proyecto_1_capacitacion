"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Search, MapPin, ChevronDown, ChevronRight, User } from "lucide-react";
import { SignInButton, useAuth, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { getGeoCache, setGeoCache, isGeoDetected } from "@/lib/geo-cache";

import { useParams, usePathname } from "next/navigation";

type navdato = {
  ciudad: string;
  estado: string;
  region: string[];
};

export function Navbar() {
  const { isLoaded, userId } = useAuth();
  const { user } = useUser();
  const params = useParams();
  const pathname = usePathname();

  // Helper para convertir el slug de la URL a texto legible
  function slugToName(slug: string): string {
    return decodeURIComponent(slug).replace(/-/g, " ");
  }

  const selectedState = params?.estado
    ? slugToName(params.estado as string)
    : "";
  const ciudad = params?.ciudad ? slugToName(params.ciudad as string) : "";

  const [abierto, setAbierto] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setAbierto(false);
      }
    }
    if (abierto) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [abierto]);

  // Estados para controlar los datos dinámicos
  const [locacion, setLocacion] = React.useState<navdato[]>([]);
  const [busquedaQuery, setBusquedaQuery] = React.useState("");
  const [estadoActivo, setEstadoActivo] = React.useState("");

  const [ciudadDetectada, setCiudadDetectada] = React.useState("");
  const [estadoDetectado, setEstadoDetectado] = React.useState("");

  // Inicializar desde el caché global para que persista entre navegaciones (después del SSR)
  React.useEffect(() => {
    const cachedGeo = getGeoCache();
    if (cachedGeo.ciudad) setCiudadDetectada(cachedGeo.ciudad);
    if (cachedGeo.estado) {
      setEstadoDetectado(cachedGeo.estado);
      if (!selectedState && !ciudad) {
        setEstadoActivo(cachedGeo.estado);
      }
    }
  }, [selectedState, ciudad]);

  // Detección silenciosa en segundo plano para el Navbar (solo se ejecuta 1 vez)
  React.useEffect(() => {
    // Si ya hay ubicación por URL, no detectar
    if (selectedState || ciudad) return;
    // Si ya detectamos antes (caché global), no repetir
    if (isGeoDetected()) return;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(
              `/api/locations?lat=${latitude}&lon=${longitude}`,
            );
            const data = await res.json();
            const c = data?.ciudad || "";
            const e = data?.estado || "";
            // Guardar en caché global Y en estado local
            setGeoCache(c, e);
            if (c) setCiudadDetectada(c);
            if (e) {
              setEstadoDetectado(e);
              setEstadoActivo(e);
            }
          } catch (err) {
            console.error("Geolocalización navbar:", err);
          }
        },
        () => {
          // Error silencioso si el usuario deniega permisos
          setGeoCache("", "");
        },
        { timeout: 5000 },
      );
    }
  }, [selectedState, ciudad]);

  // Carga la lista de estados y municipios desde INEGI
  React.useEffect(() => {
    async function cargarLocaciones() {
      try {
        const response = await fetch("/api/locations");
        const data = await response.json();
        setLocacion(data);
        if (data.length > 0 && !estadoDetectado) {
          setEstadoActivo(data[0].estado);
        }
      } catch (error) {
        console.error("Error al cargar locaciones:", error);
      }
    }
    cargarLocaciones();
  }, [estadoDetectado]);

  // Consumimos las sucursales en tiempo real desde Convex
  const sucursales = useQuery(api.sucursales.listarConCalificacion) || [];

  // Calculamos los contadores dinámicamente en base a los datos reactivos de Convex
  const conteoEstado = React.useMemo(() => {
    const counts: Record<string, number> = {};
    sucursales.forEach((suc) => {
      if (suc.activo) {
        counts[suc.estado] = (counts[suc.estado] || 0) + 1;
      }
    });
    return counts;
  }, [sucursales]);

  const conteoCiudad = React.useMemo(() => {
    const counts: Record<string, number> = {};
    sucursales.forEach((suc) => {
      if (suc.activo) {
        counts[suc.ciudad] = (counts[suc.ciudad] || 0) + 1;
      }
    });
    return counts;
  }, [sucursales]);

  const router = useRouter();

  // Convierte texto a slug URL: "Coahuila de Zaragoza" → "coahuila-de-zaragoza"
  function toSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // elimina tildes
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  const handleSelectLocation = (locationName: string, stateName: string) => {
    setAbierto(false);
    setBusquedaQuery("");

    // Guardamos la selección manual en la caché para que el Home ("/") la respete al regresar
    setGeoCache(locationName, stateName);
    setCiudadDetectada(locationName);
    setEstadoDetectado(stateName);

    const estadoSlug = toSlug(stateName);
    const ciudadSlug = toSlug(locationName);

    router.push(`/region/${estadoSlug}/${ciudadSlug}`);
  };

  const todasRegiones = locacion.flatMap((item) =>
    item.region.map((r) => ({ region: r, state: item.estado })),
  );

  const filteredResults = busquedaQuery
    ? todasRegiones.filter(
        (item) =>
          item.region.toLowerCase().includes(busquedaQuery.toLowerCase()) ||
          item.state.toLowerCase().includes(busquedaQuery.toLowerCase()),
      )
    : [];

  const currentRegions =
    locacion.find((item) => item.estado === estadoActivo)?.region || [];

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <div className="flex flex-1 items-center gap-6 max-w-3xl">
          <Link
            href="/"
            className="bg-[#006847] text-white font-bold px-4 py-2 text-xl tracking-tight rounded-none select-none shrink-0"
          >
            RestoCloud
          </Link>

          {/* Mostrar Selector de Ubicación y Buscador cuando NO estamos dentro de la sección de perfil /usuario */}
          {!pathname?.startsWith("/usuario") ? (
            <>
              {/* Selector de Ubicación Desplegable */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-label="Activar/desactivar el selector de ubicación"
                  aria-expanded={abierto}
                  onClick={() => setAbierto(!abierto)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors focus:outline-none shrink-0 border border-gray-200"
                >
                  <MapPin className="h-5 w-5 text-teal-800 shrink-0" />
                  <div className="flex flex-col items-start leading-tight min-w-0 max-w-[160px]">
                    <span className="text-sm font-semibold text-[#2D333F] uppercase tracking-wide truncate w-full">
                      {selectedState ||
                        (estadoDetectado
                          ? estadoDetectado
                          : ciudad
                            ? ciudad.split(",")[0]?.trim()
                            : "Estado")}
                    </span>
                    <span className="text-sm text-[#2D333F] truncate w-full">
                      {ciudad || ciudadDetectada || "Seleccionar ciudad"}
                    </span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-[#2D333F] shrink-0" />
                </button>

                {abierto && (
                  <div className="absolute left-0 top-full mt-2 w-[600px] bg-white border border-gray-300 shadow-xl z-50 rounded-none">
                    {/* Cabecera / Buscador */}
                    <div className="p-4 border-b border-gray-100">
                      <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          type="text"
                          placeholder="Buscar en todas las ubicaciones..."
                          value={busquedaQuery}
                          onChange={(e) => setBusquedaQuery(e.target.value)}
                          className="w-full pl-9 border-gray-300 rounded-none h-10 text-xs focus-visible:ring-1 focus-visible:ring-[#006847]"
                        />
                      </div>
                    </div>

                    <div className="min-h-[300px] max-h-[400px] overflow-hidden flex">
                      {busquedaQuery ? (
                        /* Resultados dinámicos de búsqueda */
                        <div className="w-full overflow-y-auto p-4">
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                            Resultados
                          </p>
                          {filteredResults.length > 0 ? (
                            <div className="grid grid-cols-2 gap-2">
                              {filteredResults.map((item, idx) => (
                                <button
                                  key={idx}
                                  onClick={() =>
                                    handleSelectLocation(
                                      item.region,
                                      item.state,
                                    )
                                  }
                                  className="text-left px-3 py-2 text-sm hover:bg-gray-100 transition-colors text-gray-700"
                                >
                                  <span className="font-semibold text-black">
                                    {item.region}
                                  </span>
                                  <span className="text-xs text-gray-400 block">
                                    {item.state}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500 py-4">
                              Sin coincidencias.
                            </p>
                          )}
                        </div>
                      ) : (
                        /* Panel dinámico de Doble Columna */
                        <>
                          <div className="w-1/2 border-r border-gray-200 overflow-y-auto bg-gray-50/50">
                            <div className="p-3 border-b border-gray-100 bg-white">
                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                Area
                              </span>
                            </div>
                            <div className="flex flex-col">
                              {locacion.map((item) => (
                                <button
                                  key={item.estado}
                                  onMouseEnter={() =>
                                    setEstadoActivo(item.estado)
                                  }
                                  onClick={() => setEstadoActivo(item.estado)}
                                  className={`flex items-center justify-between px-4 py-2.5 text-xs font-medium transition-colors border-l-2 text-left ${
                                    estadoActivo === item.estado
                                      ? "bg-white border-l-[#006847] text-[#006847] font-bold"
                                      : "border-l-transparent text-gray-600 hover:bg-gray-100"
                                  }`}
                                >
                                  <span>{item.estado}</span>
                                  <div className="flex items-center gap-1">
                                    {conteoEstado[item.estado] !==
                                      undefined && (
                                      <span className="text-[10px] bg-gray-100 text-gray-500 font-semibold px-1.5 py-0.5 rounded-full">
                                        {conteoEstado[item.estado]}
                                      </span>
                                    )}
                                    <ChevronRight className="h-3 w-3 opacity-60" />
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="w-1/2 overflow-y-auto bg-white">
                            <div className="p-3 border-b border-gray-100">
                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                Región
                              </span>
                            </div>
                            <div className="flex flex-col p-1">
                              {currentRegions.map((region) => (
                                <button
                                  key={region}
                                  onClick={() =>
                                    handleSelectLocation(region, estadoActivo)
                                  }
                                  className="flex items-center justify-between text-left px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-50 hover:text-[#006847] transition-colors"
                                >
                                  <span>{region}</span>
                                  {conteoCiudad[region] !== undefined && (
                                    <span className="text-[10px] bg-[#006847]/10 text-[#006847] font-bold px-1.5 py-0.5 rounded-full">
                                      {conteoCiudad[region]}
                                    </span>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="w-full max-w-md">
                <Input
                  type="text"
                  placeholder="búsqueda restaurantes, tipos de cocina"
                  className="w-full border-gray-400 rounded-none h-11 text-xs placeholder:text-gray-500 focus-visible:ring-1 focus-visible:ring-[#006847] focus-visible:border-[#006847]"
                />
              </div>
            </>
          ) : (
            /* Dentro de /usuario: Ocultar locación y búsqueda, y mostrar Links de navegación de Usuario */
            <nav className="flex items-center gap-6 ml-4">
              <Link
                href="/"
                className={`text-sm font-semibold transition-colors ${
                  pathname === "/"
                    ? "text-[#006847]"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Inicio
              </Link>
              <Link
                href="/usuario/reservas"
                className={`text-sm font-semibold transition-colors ${
                  pathname === "/usuario/reservas"
                    ? "text-[#006847]"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Mis Reservas
              </Link>
              <Link
                href="/usuario/lista"
                className={`text-sm font-semibold transition-colors ${
                  pathname === "/usuario/lista"
                    ? "text-[#006847]"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Mi Lista
              </Link>
              <Link
                href="/unete"
                className="text-sm font-medium text-gray-500 hover:text-[#006847] transition-colors hidden md:block"
              >
                Para Restaurantes
              </Link>
            </nav>
          )}
        </div>

        <div className="shrink-0 flex items-center gap-4">
          {(!isLoaded || !userId) && (
            <div className="flex items-center gap-4">
              <Link
                href="/unete"
                className="text-sm font-semibold text-gray-600 hover:text-gray-900 hidden sm:block"
              >
                Para Restaurantes
              </Link>
              <SignInButton mode="modal">
                <Button className="bg-[#006847] hover:bg-[#005137] text-white font-bold rounded-none h-11 px-6 text-sm">
                  Inicia sesión
                </Button>
              </SignInButton>
            </div>
          )}
          {isLoaded && userId && (
            <Link
              href="/usuario/perfil"
              className="flex items-center gap-2 rounded-full hover:opacity-80 transition-opacity"
            >
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={user.fullName ?? "Perfil"}
                  className="w-12 h-12 rounded-full object-cover border border-gray-200"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                  <User className="h-8 w-8 text-gray-500" />
                </div>
              )}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
