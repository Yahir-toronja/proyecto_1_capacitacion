"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import {
  ShieldCheck,
  FileCheck2,
  Building2,
  Users,
  ArrowRight,
  ShieldAlert,
  Lock,
  Store,
  CheckCircle2,
} from "lucide-react";

export default function AdminHubPage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const solicitudes = useQuery(api.admin.obtenerSolicitudesPendientes);

  const esAdmin = usuarioConvex?.rolGlobal === "admin_sistema";
  const esSoporte = usuarioConvex?.rolGlobal === "soporte";
  const numSolicitudes = solicitudes?.length || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Resumen de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Solicitudes B2B</p>
            <p className="text-3xl font-bold text-slate-900">{numSolicitudes}</p>
            <p className="text-sm text-emerald-600 font-medium mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              {numSolicitudes > 0 ? "Pendientes de revisión" : "Al día"}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <FileCheck2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Rol de Sistema</p>
            <p className="text-lg font-bold text-slate-900 capitalize mt-1">
              {usuarioConvex?.rolGlobal?.replace('_', ' ') || "Cliente"}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {esAdmin ? "Acceso total autorizado" : esSoporte ? "Acceso a mesa de ayuda" : "Sin permisos operativos"}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Estado del Sistema</p>
            <p className="text-lg font-bold text-emerald-600 mt-1 flex items-center gap-2">
              Conectado
            </p>
            <p className="text-sm text-slate-500 mt-1">Plataforma operativa</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Módulos de Operación */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Building2 className="w-5 h-5 text-emerald-600" />
          Módulos Operativos de Plataforma (Ops)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* MÓDULO 1: APROBACIÓN B2B */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col h-full group">
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                {esAdmin ? (
                  <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                    Habilitado
                  </span>
                ) : (
                  <span className="bg-red-50 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Restringido
                  </span>
                )}
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Aprobación de Franquicias</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Revisa las solicitudes entrantes de nuevos restaurantes. Autoriza franquicias y genera automáticamente cuentas para los representantes.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              {esAdmin ? (
                <Link
                  href="/admin/dashboard"
                  className="flex items-center justify-center gap-2 w-full bg-slate-900 hover:bg-emerald-600 text-white font-medium px-4 py-2.5 rounded-xl transition-colors"
                >
                  <span>Ir a Solicitudes ({numSolicitudes})</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-xl">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Sin permisos para aprobar franquicias.</span>
                </div>
              )}
            </div>
          </div>

          {/* MÓDULO 2: DIRECTORIO DE FRANQUICIAS Y SUCURSALES */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col h-full group">
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Store className="w-6 h-6" />
                </div>
                <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  Soporte & Admin
                </span>
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Directorio de Red</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Consulta de la red de restaurantes, franquicias registradas y estado operativo de sucursales en tiempo real.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <Link
                href="/admin/franquicias"
                className="flex items-center justify-center gap-2 w-full bg-slate-900 hover:bg-emerald-600 text-white font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <span>Ver Franquicias y Sucursales</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* MÓDULO 3: DIRECTORIO DE SUCURSALES */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col h-full group">
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 mb-4 group-hover:bg-slate-800 group-hover:text-white transition-colors">
                  <Store className="w-6 h-6" />
                </div>
                <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-2.5 py-1 rounded-full">
                  Consulta Pública
                </span>
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Directorio de Sucursales</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Consulta rápida de la red de restaurantes, ubicaciones geográficas y estados de operación en tiempo real.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <Link
                href="/"
                className="flex items-center justify-center gap-2 w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <span>Ver Catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* MÓDULO 4: PERMISOS Y ROLES */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col h-full group">
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-4 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <Users className="w-6 h-6" />
                </div>
                {esAdmin ? (
                  <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                    Habilitado
                  </span>
                ) : (
                  <span className="bg-red-50 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Restringido
                  </span>
                )}
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Administración de Roles</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Asignación y auditoría de roles globales (admin_sistema, soporte) y permisos de personal de franquicias.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
               {esAdmin ? (
                <Link
                  href="/admin/roles"
                  className="flex items-center justify-center gap-2 w-full bg-slate-900 hover:bg-purple-600 text-white font-medium px-4 py-2.5 rounded-xl transition-colors"
                >
                  <span>Gestionar Roles</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Requiere nivel Super Admin.</span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
