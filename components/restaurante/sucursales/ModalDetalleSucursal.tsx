"use client";

import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  X,
  Store,
  MapPin,
  Phone,
  Clock,
  Users,
  LayoutGrid,
  Utensils,
  CalendarCheck,
  ArrowRight,
  CheckCircle2,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { Id } from "@/convex/_generated/dataModel";

interface ModalDetalleSucursalProps {
  sucursal: {
    _id: Id<"sucursales">;
    nombre: string;
    ciudad: string;
    estado: string;
    direccion: string;
    telefono?: string;
    horarios: string;
    capacidad: number;
    activo: boolean;
    tipoDeComida: string;
    zona?: string;
  };
  onClose: () => void;
  onSeleccionarSucursal?: (sucursalId: string) => void;
}

export function ModalDetalleSucursal({
  sucursal,
  onClose,
  onSeleccionarSucursal,
}: ModalDetalleSucursalProps) {
  const mesas = useQuery(api.mesas.listarPorSucursal, { sucursalId: sucursal._id });
  const pedidos = useQuery(api.pedidos.listarPorSucursal, { sucursalId: sucursal._id });
  const reservas = useQuery(api.reservas.listarPorSucursal, { sucursalId: sucursal._id });

  const listaMesas = mesas || [];
  const listaPedidos = pedidos || [];
  const listaReservas = reservas || [];

  const mesasLibres = listaMesas.filter((m) => m.estado === "disponible").length;
  const mesasOcupadas = listaMesas.filter((m) => m.estado === "ocupada").length;
  const mesasReservadas = listaMesas.filter((m) => m.estado === "reservada").length;

  const comandasActivas = listaPedidos.filter((p) => p.estado !== "entregado" && p.estado !== "cancelado");
  const totalVentasComandas = listaPedidos
    .filter((p) => p.estado !== "cancelado")
    .reduce((acc, p) => acc + (p.total || 0), 0);

  const reservasActivas = listaReservas.filter((r) => r.estado === "pendiente" || r.estado === "confirmada");

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden my-8 border border-slate-100 space-y-4">
        {/* Header */}
        <div className="bg-[#004d34] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-bold">
              <Store className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Detalle de Unidad Operativa
              </span>
              <h3 className="text-xl font-extrabold tracking-tight">{sucursal.nombre}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-xs">
          {/* Información General de Sucursal */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-slate-900 text-sm">{sucursal.ciudad}, {sucursal.estado}</span>
              <span
                className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] ${
                  sucursal.activo
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {sucursal.activo ? "En Línea / Operativo" : "Pausada"}
              </span>
            </div>

            <p className="text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {sucursal.direccion}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-200/80 text-slate-500 font-medium">
              {sucursal.telefono && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  {sucursal.telefono}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                {sucursal.horarios}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                Aforo: {sucursal.capacidad} pax
              </span>
            </div>
          </div>

          {/* Estado Operativo en Vivo */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
              Estado Operativo en Tiempo Real
            </h4>

            <div className="grid grid-cols-3 gap-3">
              {/* Mesas */}
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-2xl text-center space-y-1">
                <div className="w-7 h-7 bg-emerald-100 text-[#006847] rounded-lg flex items-center justify-center mx-auto">
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <p className="font-extrabold text-slate-900 text-sm">{listaMesas.length} Mesas</p>
                <p className="text-[10px] text-emerald-800 font-medium">
                  {mesasLibres} Libres • {mesasOcupadas} Ocupadas
                </p>
              </div>

              {/* Comandas */}
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-2xl text-center space-y-1">
                <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-lg flex items-center justify-center mx-auto">
                  <Utensils className="w-4 h-4" />
                </div>
                <p className="font-extrabold text-slate-900 text-sm">{comandasActivas.length} Comandas</p>
                <p className="text-[10px] text-blue-800 font-medium">
                  ${totalVentasComandas.toFixed(2)} acumulados
                </p>
              </div>

              {/* Reservas */}
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl text-center space-y-1">
                <div className="w-7 h-7 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center mx-auto">
                  <CalendarCheck className="w-4 h-4" />
                </div>
                <p className="font-extrabold text-slate-900 text-sm">{reservasActivas.length} Reservas</p>
                <p className="text-[10px] text-amber-900 font-medium">Pendientes/Confirmadas</p>
              </div>
            </div>
          </div>

          {/* Acciones de Operación Directa */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <Link
              href="/restaurante/sucursales"
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <Settings className="w-4 h-4 text-slate-500" />
              <span>Configuración</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                if (onSeleccionarSucursal) {
                  onSeleccionarSucursal(sucursal._id);
                }
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <span>Gestionar esta Sucursal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
