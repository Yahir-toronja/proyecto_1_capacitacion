"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Building,
  Store,
  Mail,
  Phone,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  Power,
  Layers,
  MapPin,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";

export default function AdminFranquiciasPage() {
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);
  const cambiarEstatus = useMutation(api.admin.cambiarEstatusFranquicia);
  const toggleSucursal = useMutation(api.admin.toggleEstadoSucursal);

  const [busqueda, setBusqueda] = useState("");
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const franquiciasList = datosRed?.franquicias || [];
  const sucursalesList = datosRed?.sucursales || [];

  const franquiciasFiltradas = franquiciasList.filter(
    (f) =>
      f.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      f.correo.toLowerCase().includes(busqueda.toLowerCase())
  );

  async function handleCambiarEstatusFranquicia(
    franquiciaId: Id<"franquicias">,
    nuevoEstatus: "aprobada" | "pendiente" | "rechazada"
  ) {
    setProcesandoId(franquiciaId);
    try {
      await cambiarEstatus({ franquiciaId, nuevoEstatus });
    } catch (e) {
      console.error(e);
      alert("Error al actualizar la franquicia");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleToggleSucursal(sucursalId: Id<"sucursales">, estadoActual: boolean) {
    setProcesandoId(sucursalId);
    try {
      await toggleSucursal({ sucursalId, activo: !estadoActual });
    } catch (e) {
      console.error(e);
      alert("Error al cambiar el estado de la sucursal");
    } finally {
      setProcesandoId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Building className="w-6 h-6 text-emerald-600" />
            Gestión Jerárquica de Red (1 Franquicia → N Sucursales)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Visualiza la relación padre-hijo de tu red de restaurantes y administra el estado operativo en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Control Operativo Activo
          </span>
        </div>
      </div>

      {/* Buscador & Contadores Jerárquicos */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar franquicia o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full text-sm pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 w-full sm:w-auto justify-end">
          <span className="bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-slate-500" />
            <strong>{franquiciasList.length}</strong> Franquicias Padre
          </span>
          <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-1.5">
            <Store className="w-4 h-4 text-emerald-600" />
            <strong>{sucursalesList.length}</strong> Sucursales Hijas
          </span>
        </div>
      </div>

      {/* Árbol Jerárquico: Franquicia (Padre) -> Sucursales (Hijas) */}
      {datosRed === undefined ? (
        <div className="p-12 text-center text-sm text-slate-500">Cargando jerarquía de red...</div>
      ) : franquiciasFiltradas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-sm">
          No se encontraron franquicias registradas.
        </div>
      ) : (
        <div className="space-y-6">
          {franquiciasFiltradas.map((franquicia) => {
            const sucursalesHijas = sucursalesList.filter(
              (s) => s.franquiciaId === franquicia._id
            );

            return (
              <div
                key={franquicia._id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all"
              >
                {/* CABECERA PADRE: FRANQUICIA */}
                <div className="bg-slate-900 text-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="bg-emerald-500 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider">
                        Franquicia Padre
                      </span>
                      <h2 className="text-xl font-bold tracking-tight text-white">
                        {franquicia.nombre}
                      </h2>
                      <span className="text-xs bg-slate-800 text-slate-300 font-semibold px-2.5 py-0.5 rounded-md uppercase">
                        Plan {franquicia.plan}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {franquicia.correo}
                      </span>
                      {franquicia.telefono && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {franquicia.telefono}
                        </span>
                      )}
                      {franquicia.nombreRepresentante && (
                        <span className="text-slate-300 font-medium">
                          Rep: {franquicia.nombreRepresentante}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Acciones de Franquicia */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right mr-2 hidden sm:block">
                      <p className="text-[11px] text-slate-400 uppercase font-semibold">Estado Franquicia</p>
                      <span
                        className={`text-xs font-bold capitalize ${
                          franquicia.estatus === "aprobada"
                            ? "text-emerald-400"
                            : franquicia.estatus === "rechazada"
                            ? "text-red-400"
                            : "text-amber-400"
                        }`}
                      >
                        {franquicia.estatus || "Aprobada"}
                      </span>
                    </div>

                    {franquicia.estatus !== "aprobada" && (
                      <button
                        disabled={procesandoId === franquicia._id}
                        onClick={() => handleCambiarEstatusFranquicia(franquicia._id, "aprobada")}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Aprobar / Activar
                      </button>
                    )}

                    {franquicia.estatus === "aprobada" && (
                      <button
                        disabled={procesandoId === franquicia._id}
                        onClick={() => handleCambiarEstatusFranquicia(franquicia._id, "rechazada")}
                        className="bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Suspender
                      </button>
                    )}
                  </div>
                </div>

                {/* RAMAS HIJAS: SUCURSALES (1 -> N) */}
                <div className="p-6 bg-slate-50/50 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <ChevronRight className="w-4 h-4 text-emerald-600" />
                      Sucursales Vincularas (Hijas) — Total: {sucursalesHijas.length}
                    </h4>

                    <span className="text-xs text-slate-400 italic">
                      Cada sucursal pertenece exclusivamente a {franquicia.nombre}
                    </span>
                  </div>

                  {sucursalesHijas.length === 0 ? (
                    <div className="p-6 bg-white border border-slate-200/80 rounded-xl text-center text-xs text-slate-400">
                      Esta franquicia aún no tiene sucursales registradas.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sucursalesHijas.map((sucursal) => (
                        <div
                          key={sucursal._id}
                          className={`bg-white border rounded-xl p-4 shadow-sm transition-all space-y-3 ${
                            sucursal.activo
                              ? "border-slate-200 hover:border-emerald-300"
                              : "border-slate-200 opacity-75 bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                <Store className="w-3 h-3 text-emerald-600" />
                                Sucursal Hija
                              </span>
                              <h5 className="font-bold text-slate-900 text-base">
                                {sucursal.nombre}
                              </h5>
                              <p className="text-xs text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                {sucursal.ciudad}, {sucursal.estado} ({sucursal.direccion})
                              </p>
                            </div>

                            <span
                              className={`text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                                sucursal.activo
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-slate-100 text-slate-600 border border-slate-200"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  sucursal.activo ? "bg-emerald-500" : "bg-slate-400"
                                }`}
                              ></span>
                              {sucursal.activo ? "En Línea" : "Inactiva"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1 text-slate-600">
                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                Capacidad: <strong>{sucursal.capacidad} pax</strong>
                              </span>
                              {sucursal.tipoDeComida && (
                                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[11px]">
                                  {sucursal.tipoDeComida}
                                </span>
                              )}
                            </div>

                            {/* Botón para Administrar Sucursal (Activar / Pausar) */}
                            <button
                              disabled={procesandoId === sucursal._id}
                              onClick={() => handleToggleSucursal(sucursal._id, Boolean(sucursal.activo))}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                                sucursal.activo
                                  ? "bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                              {sucursal.activo ? "Desactivar" : "Activar Sucursal"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
