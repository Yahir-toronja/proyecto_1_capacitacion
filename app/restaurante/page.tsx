"use client";

import React, { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Store,
  Utensils,
  MapPin,
  Phone,
  Mail,
  Plus,
  Settings,
  CalendarCheck,
  LayoutGrid,
  BookOpen,
  BarChart3,
  ArrowRight,
} from "lucide-react";

export default function RestauranteDashboardPage() {
  const { user } = useUser();
  const router = useRouter();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const franquicia = usuarioConvex?.personal?.franquicia;
  const sucursalAsignadaId = usuarioConvex?.personal?.sucursalId;
  const rol = usuarioConvex?.rolRestaurante;

  const misSucursales =
    datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  const targetSucursalId = sucursalAsignadaId || misSucursales[0]?._id;

  // Redirección automática si el usuario es Encargado o Staff a su sucursal dedicada
  useEffect(() => {
    if (rol && rol !== "dueno_franquicia" && targetSucursalId) {
      router.replace(`/restaurante/sucursales/${targetSucursalId}`);
    }
  }, [rol, targetSucursalId, router]);

  const sucursalesActivas = misSucursales.filter((s) => s.activo).length;
  const sucursalesPausadas = misSucursales.filter((s) => !s.activo).length;

  const pedidosConvex = useQuery(
    api.pedidos.listarPorFranquicia,
    franquicia?._id ? { franquiciaId: franquicia._id } : "skip"
  );

  const totalVentasDia = React.useMemo(() => {
    const pedidos = (pedidosConvex || []) as Array<Record<string, unknown> & { estado?: string; _creationTime?: number; totalCalculado?: number; total?: number }>;
    const inicioHoy = new Date();
    inicioHoy.setHours(0, 0, 0, 0);
    const timestampHoy = inicioHoy.getTime();

    return pedidos
      .filter((p) => p.estado !== "cancelado" && (p._creationTime ? p._creationTime >= timestampHoy : true))
      .reduce((acc: number, p) => acc + (p.totalCalculado || p.total || 0), 0);
  }, [pedidosConvex]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Limpio */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">
            <Building2 className="w-4 h-4 text-[#006847]" />
            <span>Centro de Control Franquicia</span>
            <span>•</span>
            <span className="text-emerald-700 font-bold">Plan {franquicia?.plan || "Básico"}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {franquicia?.nombre || "Mi Franquicia"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Consolidado general de tu marca y acceso a sucursales activas en tiempo real.
          </p>
        </div>

        {franquicia?.correo && (
          <div className="text-right text-xs text-slate-500 font-medium hidden md:block">
            <p className="font-semibold text-slate-800">{franquicia.correo}</p>
            {franquicia.telefono && <p className="text-slate-500">{franquicia.telefono}</p>}
          </div>
        )}
      </div>

      {/* Accesos Rápidos Módulos Marca */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          href="/restaurante/mesas"
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-xs">Mesas Marca</h3>
            <p className="text-[11px] text-slate-500">Control global</p>
          </div>
        </Link>

        <Link
          href="/restaurante/pedidos"
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <Utensils className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-xs">Comandas Marca</h3>
            <p className="text-[11px] text-slate-500">POS en tiempo real</p>
          </div>
        </Link>

        <Link
          href="/restaurante/reservas"
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <CalendarCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-xs">Reservaciones</h3>
            <p className="text-[11px] text-slate-500">Gestión comensales</p>
          </div>
        </Link>

        <Link
          href="/restaurante/menu"
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-xs">Menú Corporativo</h3>
            <p className="text-[11px] text-slate-500">Catálogo global</p>
          </div>
        </Link>
      </div>

      {/* Métricas Reales de Operación */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Ventas del Día
            </p>
            <p className="text-2xl font-black text-slate-900">
              ${totalVentasDia.toFixed(2)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Comandas activas de hoy</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#006847] flex items-center justify-center font-bold">
            <BarChart3 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Red de Sucursales
            </p>
            <p className="text-2xl font-black text-slate-900">{misSucursales.length}</p>
            <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
              <span className="text-emerald-700 font-bold">{sucursalesActivas} Activas</span>
              <span>•</span>
              <span className="text-slate-400">{sucursalesPausadas} Pausadas</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Store className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Tu Rol Operativo
            </p>
            <p className="text-lg font-bold text-slate-900 capitalize">
              {rol?.replace("_", " ") || "Dueño de Franquicia"}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Nivel de autorización</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Utensils className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Lista de Sucursales con Navegación Dedicada por URL */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Store className="w-5 h-5 text-[#006847]" />
              Sucursales de {franquicia?.nombre || "Mi Negocio"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Haz clic en cualquier tarjeta para ingresar a su ruta operativa dedicada (`/restaurante/sucursales/[id]`).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/restaurante/sucursales"
              className="text-xs font-bold text-white bg-[#006847] hover:bg-[#005137] px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Sucursal / Administrar</span>
            </Link>
          </div>
        </div>

        {misSucursales.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
            <p>Aún no tienes sucursales registradas en el sistema.</p>
            <Link
              href="/restaurante/sucursales"
              className="inline-flex items-center gap-2 bg-[#006847] text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              <Plus className="w-3.5 h-3.5" />
              Crear Nueva Sucursal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {misSucursales.map((sucursal) => (
              <Link
                key={sucursal._id}
                href={`/restaurante/sucursales/${sucursal._id}`}
                className="bg-slate-50 border border-slate-200 hover:border-[#006847] hover:bg-emerald-50/30 transition-all rounded-2xl p-5 flex flex-col justify-between space-y-3 group shadow-xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base group-hover:text-[#006847] transition-colors flex items-center gap-2">
                      <span>{sucursal.nombre}</span>
                    </h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {sucursal.ciudad}, {sucursal.estado} ({sucursal.direccion})
                    </p>
                  </div>

                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      sucursal.activo
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {sucursal.activo ? "En Línea" : "Pausada"}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
                  <span>Aforo: <strong>{sucursal.capacidad} pax</strong></span>
                  <span className="text-[11px] font-bold text-[#006847] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Ingresar a la sucursal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
