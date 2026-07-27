"use client";

import { Users, Trash2, CalendarCheck, Utensils, CheckCircle2, User, DollarSign, LogOut } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export interface MesaItem {
  _id: Id<"mesas">;
  sucursalId: Id<"sucursales">;
  idNumero: string;
  capacidad: number;
  tipoMesa: string;
  estado: "disponible" | "ocupada" | "reservada";
  sucursalNombre?: string;
  reservaActiva?: {
    id: Id<"reservas">;
    nombre: string;
    telefono?: string;
    numeroPersonas: number;
    fecha: number;
    estado: string;
  } | null;
  pedidoActivo?: {
    id: Id<"pedidos">;
    estado: string;
    total: number;
    cantidadItems: number;
  } | null;
}

interface TarjetaMesaProps {
  mesa: MesaItem;
  procesandoId?: string | null;
  puedeEliminar?: boolean;
  onCambiarEstado: (mesaId: Id<"mesas">, nuevoEstado: "disponible" | "ocupada" | "reservada") => void;
  onAsignarReserva?: (mesa: MesaItem) => void;
  onAbrirComanda?: (mesa: MesaItem) => void;
  onSentarReserva?: (reservaId: Id<"reservas">, mesaId: Id<"mesas">) => void;
  onLiberarMesa?: (mesaId: Id<"mesas">) => void;
  onEliminar: (mesaId: Id<"mesas">, idNumero: string) => void;
}

export function TarjetaMesa({
  mesa,
  procesandoId,
  puedeEliminar = true,
  onCambiarEstado,
  onAsignarReserva,
  onAbrirComanda,
  onSentarReserva,
  onLiberarMesa,
  onEliminar,
}: TarjetaMesaProps) {
  const estaOcupada = mesa.estado === "ocupada";
  const estaReservada = mesa.estado === "reservada";
  const estaDisponible = mesa.estado === "disponible";

  return (
    <div
      className={`bg-white border rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between transition-all ${
        estaDisponible
          ? "border-emerald-200 hover:border-emerald-300 bg-white"
          : estaOcupada
          ? "border-amber-300 bg-amber-50/20"
          : "border-blue-300 bg-blue-50/20"
      }`}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded">
              {mesa.tipoMesa || "Salón Principal"}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">{mesa.idNumero}</h3>
            {mesa.sucursalNombre && (
              <p className="text-[11px] text-slate-400 font-medium">{mesa.sucursalNombre}</p>
            )}
          </div>

          <span
            className={`text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1.5 shrink-0 ${
              estaDisponible
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : estaOcupada
                ? "bg-amber-100 text-amber-900 border border-amber-300"
                : "bg-blue-100 text-blue-900 border border-blue-300"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                estaDisponible
                  ? "bg-emerald-600 animate-pulse"
                  : estaOcupada
                  ? "bg-amber-600"
                  : "bg-blue-600"
              }`}
            ></span>
            {estaDisponible && "Disponible"}
            {estaOcupada && "Ocupada"}
            {estaReservada && "Reservada"}
          </span>
        </div>

        {/* Capacidad */}
        <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <span className="flex items-center gap-1.5 font-semibold text-slate-700">
            <Users className="w-4 h-4 text-slate-400" />
            Aforo Máximo:
          </span>
          <span className="font-extrabold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
            {mesa.capacidad} pax
          </span>
        </div>

        {/* Información Dinámica de Reservación Activa */}
        {estaReservada && mesa.reservaActiva && (
          <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl space-y-1 text-xs text-blue-950">
            <p className="font-extrabold flex items-center gap-1.5 text-blue-900">
              <User className="w-3.5 h-3.5 text-blue-600" />
              {mesa.reservaActiva.nombre}
            </p>
            <p className="text-[11px] text-blue-700">
              Reserva de {mesa.reservaActiva.numeroPersonas} personas •{" "}
              {new Date(mesa.reservaActiva.fecha).toLocaleTimeString("es-MX", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        )}

        {/* Información Dinámica de Pedido / Comanda Activa */}
        {estaOcupada && (
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl space-y-1 text-xs text-amber-950">
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1 text-amber-900">
                <Utensils className="w-3.5 h-3.5 text-amber-600" />
                Comanda Activa
              </span>
              <span className="font-extrabold text-emerald-700 text-sm">
                ${mesa.pedidoActivo?.total?.toFixed(2) || "0.00"} MXN
              </span>
            </div>
            <p className="text-[11px] text-amber-800 font-medium">
              {mesa.pedidoActivo ? `${mesa.pedidoActivo.cantidadItems} platillos en consumo` : "Mesa ocupada sin consumos registrados"}
            </p>
          </div>
        )}
      </div>

      {/* Botones contextuales según el estado de la mesa */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        {estaDisponible && (
          <div className="grid grid-cols-2 gap-2">
            <button
              disabled={procesandoId === mesa._id}
              onClick={() => onAsignarReserva && onAsignarReserva(mesa)}
              className="text-[11px] font-bold py-2 px-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all flex items-center justify-center gap-1"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Asignar Reserva</span>
            </button>

            <button
              disabled={procesandoId === mesa._id}
              onClick={() => onAbrirComanda && onAbrirComanda(mesa)}
              className="text-[11px] font-bold py-2 px-2 bg-[#006847] text-white hover:bg-[#005137] rounded-xl transition-all flex items-center justify-center gap-1 shadow-xs"
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Abrir Comanda</span>
            </button>
          </div>
        )}

        {estaReservada && (
          <button
            disabled={procesandoId === mesa._id}
            onClick={() => {
              if (mesa.reservaActiva && onSentarReserva) {
                onSentarReserva(mesa.reservaActiva.id, mesa._id);
              } else {
                onCambiarEstado(mesa._id, "ocupada");
              }
            }}
            className="w-full text-xs font-bold py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Sentar Comensales (Ocupar)</span>
          </button>
        )}

        {estaOcupada && (
          <div className="grid grid-cols-2 gap-2">
            <button
              disabled={procesandoId === mesa._id}
              onClick={() => onAbrirComanda && onAbrirComanda(mesa)}
              className="text-[11px] font-bold py-2 px-2 bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300 rounded-xl transition-all flex items-center justify-center gap-1"
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>+ Ver/Comanda</span>
            </button>

            <button
              disabled={procesandoId === mesa._id}
              onClick={() => onLiberarMesa ? onLiberarMesa(mesa._id) : onCambiarEstado(mesa._id, "disponible")}
              className="text-[11px] font-bold py-2 px-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl transition-all flex items-center justify-center gap-1 shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Liberar Mesa</span>
            </button>
          </div>
        )}

        {puedeEliminar && (
          <button
            disabled={procesandoId === mesa._id}
            onClick={() => onEliminar(mesa._id, mesa.idNumero)}
            className="w-full text-[11px] font-bold text-slate-400 hover:text-red-600 py-1 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-1 mt-1"
          >
            <Trash2 className="w-3 h-3" />
            <span>Eliminar Mesa</span>
          </button>
        )}
      </div>
    </div>
  );
}
