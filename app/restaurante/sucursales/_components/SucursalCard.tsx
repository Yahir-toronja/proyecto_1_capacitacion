"use client";

import {
  MapPin,
  Clock,
  Phone,
  Users,
  Utensils,
  Settings,
  Trash2,
  Power,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface SucursalCardProps {
  sucursal: {
    _id: Id<"sucursales">;
    nombre: string;
    descripcion?: string;
    tipoDeComida?: string;
    zona?: string;
    activo: boolean;
    direccion: string;
    ciudad: string;
    estado: string;
    postal?: string;
    horarios?: string;
    telefono?: string;
    capacidad: number;
    precios?: string;
  };
  procesandoId: string | null;
  onAbrirEdicion: (sucursal: SucursalCardProps["sucursal"]) => void;
  onToggleSucursal: (sucursalId: Id<"sucursales">, estadoActual: boolean) => void;
  onEliminarSucursal: (sucursalId: Id<"sucursales">, nombre: string) => void;
}

export function SucursalCard({
  sucursal,
  procesandoId,
  onAbrirEdicion,
  onToggleSucursal,
  onEliminarSucursal,
}: SucursalCardProps) {
  return (
    <div
      className={`bg-white border rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-5 transition-all ${
        sucursal.activo
          ? "border-slate-200 hover:border-emerald-200"
          : "border-slate-200 opacity-85 bg-slate-50/80"
      }`}
    >
      <div className="space-y-4">
        {/* Encabezado de la Tarjeta */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#006847] uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100">
                {sucursal.tipoDeComida || "Restaurante"}
              </span>
              {sucursal.zona && (
                <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  {sucursal.zona}
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900">{sucursal.nombre}</h3>
          </div>

          <span
            className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0 ${
              sucursal.activo
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : "bg-slate-200 text-slate-700 border border-slate-300"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                sucursal.activo ? "bg-emerald-600 animate-pulse" : "bg-slate-500"
              }`}
            ></span>
            {sucursal.activo ? "En Línea" : "Pausada"}
          </span>
        </div>

        {/* Detalles de la Sucursal */}
        <div className="space-y-2 text-xs text-slate-600 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
          <p className="flex items-start gap-2 text-slate-700 font-medium">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              {sucursal.direccion}, {sucursal.ciudad}, {sucursal.estado}{" "}
              {sucursal.postal && `(C.P. ${sucursal.postal})`}
            </span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
            <p className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{sucursal.horarios || "Sin horario configurado"}</span>
            </p>

            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{sucursal.telefono || "Tel. no registrado"}</span>
            </p>

            <p className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Capacidad: <strong>{sucursal.capacidad} pax</strong></span>
            </p>

            <p className="flex items-center gap-2">
              <Utensils className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Rango: <strong>{sucursal.precios || "$$"}</strong></span>
            </p>
          </div>

          {sucursal.descripcion && (
            <p className="text-slate-500 italic pt-1 border-t border-slate-200/60">
              "{sucursal.descripcion}"
            </p>
          )}
        </div>
      </div>

      {/* Botones de Acción */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onAbrirEdicion(sucursal)}
            className="text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 border border-slate-200"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            <span>Configurar</span>
          </button>

          <button
            disabled={procesandoId === sucursal._id}
            onClick={() => onEliminarSucursal(sucursal._id, sucursal.nombre)}
            title="Eliminar Sucursal"
            className="p-2 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors border border-slate-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          disabled={procesandoId === sucursal._id}
          onClick={() => onToggleSucursal(sucursal._id, sucursal.activo)}
          className={`text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-2 ${
            sucursal.activo
              ? "bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200"
              : "bg-[#006847] hover:bg-[#005137] text-white shadow-sm"
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{sucursal.activo ? "Pausar" : "Activar en Línea"}</span>
        </button>
      </div>
    </div>
  );
}
