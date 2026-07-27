"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Headphones, ShieldAlert, Search, Store, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function AdminSoportePage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosSoporte = useQuery(api.admin.obtenerResumenSoporte);
  const [busqueda, setBusqueda] = useState("");

  const esAdmin = usuarioConvex?.rolGlobal === "admin_sistema";
  const esSoporte = usuarioConvex?.rolGlobal === "soporte";

  if (usuarioConvex && !esAdmin && !esSoporte) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Acceso Restringido</h2>
        <p className="text-sm text-slate-500 max-w-md mb-6">
          No tienes permisos para acceder a la Mesa de Ayuda y Soporte Técnico. Requiere rol de Soporte o Administrador.
        </p>
        <Link href="/admin" className="bg-slate-900 text-white font-medium text-sm px-5 py-2.5 rounded-xl hover:bg-slate-800 transition-colors">
          Volver al Resumen
        </Link>
      </div>
    );
  }

  const franquiciasList = datosSoporte?.franquicias || [];
  const sucursalesList = datosSoporte?.sucursales || [];

  const franquiciasFiltradas = franquiciasList.filter(
    (f) =>
      f.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      f.correo.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Headphones className="w-6 h-6 text-blue-600" />
            Mesa de Ayuda & Soporte Técnico
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Atención e incidencias operativas de franquicias y sucursales en Convex.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-lg border border-blue-100 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            Conexión DB Activa
          </span>
        </div>
      </div>

      {/* Buscador */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar franquicia o representante..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full text-sm pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 w-full sm:w-auto justify-end">
          <span className="bg-slate-100 px-3 py-1.5 rounded-lg">{franquiciasList.length} Franquicias En Red</span>
          <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100">{sucursalesList.length} Sucursales Conectadas</span>
        </div>
      </div>

      {/* Lista Real de Franquicias y Sucursales en Convex */}
      {datosSoporte === undefined ? (
        <div className="p-12 text-center text-sm text-slate-500">Cargando directorio de soporte real...</div>
      ) : franquiciasFiltradas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-sm">
          No se encontraron registros de franquicias registradas.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {franquiciasFiltradas.map((f) => {
            const misSucursales = sucursalesList.filter((s) => s.franquiciaId === f._id);
            return (
              <div key={f._id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900">{f.nombre}</h3>
                      <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-0.5 rounded-md uppercase">
                        Plan {f.plan}
                      </span>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        f.estatus === "aprobada" 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}>
                        {f.estatus || "Activa"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                      <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-slate-400" /> {f.correo}</span>
                      {f.telefono && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400" /> {f.telefono}</span>}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      {misSucursales.length} {misSucursales.length === 1 ? "Sucursal" : "Sucursales"}
                    </span>
                  </div>
                </div>

                {/* Sucursales vinculadas */}
                {misSucursales.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {misSucursales.map((s) => (
                      <div key={s._id} className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center justify-between">
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <Store className="w-3.5 h-3.5 text-blue-600" />
                            {s.nombre}
                          </p>
                          <p className="text-[11px] text-slate-500">{s.ciudad}, {s.estado}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.activo ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                          {s.activo ? "En Línea" : "Inactiva"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
