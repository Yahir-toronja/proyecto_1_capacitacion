"use client";

import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  Clock3,
  Phone,
  User,
  MessageSquare,
  LayoutGrid,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export interface ReservaItem {
  _id: Id<"reservas">;
  nombreCliente: string;
  correoCliente: string;
  telefonoCliente: string;
  fecha: string;
  hora: string;
  personas: number;
  estado: "pendiente" | "confirmada" | "cancelada" | "completada";
  notas?: string;
  sucursalNombre?: string;
  mesaId?: Id<"mesas">;
  mesaNombre?: string;
}

interface TablaReservasProps {
  reservas: ReservaItem[];
  procesandoId?: string | null;
  puedeCancelar?: boolean;
  onCambiarEstado: (reservaId: Id<"reservas">, nuevoEstado: "confirmada" | "cancelada" | "completada") => void;
  onSentar?: (reservaId: Id<"reservas">, mesaId?: Id<"mesas">) => void;
}

export function TablaReservas({
  reservas,
  procesandoId,
  puedeCancelar = true,
  onCambiarEstado,
  onSentar,
}: TablaReservasProps) {
  if (reservas.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-sm shadow-sm space-y-2">
        <div className="w-12 h-12 bg-emerald-50 text-[#006847] rounded-full flex items-center justify-center mx-auto mb-3">
          <Calendar className="w-6 h-6" />
        </div>
        <p className="font-bold text-slate-800 text-base">No hay reservaciones encontradas</p>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          No hay reservas que coincidan con el filtro seleccionado en este momento.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Comensal</th>
              <th className="py-3.5 px-4">Fecha & Hora</th>
              <th className="py-3.5 px-4">Personas</th>
              <th className="py-3.5 px-4">Mesa Asignada</th>
              <th className="py-3.5 px-4">Sucursal</th>
              <th className="py-3.5 px-4">Estado</th>
              <th className="py-3.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {reservas.map((r) => (
              <tr key={r._id} className="hover:bg-slate-50/80 transition-colors">
                {/* Comensal */}
                <td className="py-4 px-4">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 text-[#006847] flex items-center justify-center font-bold text-xs shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{r.nombreCliente}</p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {r.telefonoCliente || r.correoCliente}
                      </p>
                      {r.notas && (
                        <p className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 mt-1 inline-flex items-center gap-1">
                          <MessageSquare className="w-2.5 h-2.5" />
                          {r.notas}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Fecha & Hora */}
                <td className="py-4 px-4 font-medium text-slate-700">
                  <div className="space-y-1">
                    <span className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Calendar className="w-3.5 h-3.5 text-[#006847]" />
                      {r.fecha}
                    </span>
                    <span className="flex items-center gap-1 text-[#006847]">
                      <Clock className="w-3.5 h-3.5" />
                      {r.hora}
                    </span>
                  </div>
                </td>

                {/* Personas */}
                <td className="py-4 px-4">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    {r.personas} pax
                  </span>
                </td>

                {/* Mesa Asignada */}
                <td className="py-4 px-4 font-bold text-slate-800">
                  {r.mesaNombre ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                      <LayoutGrid className="w-3.5 h-3.5 text-[#006847]" />
                      {r.mesaNombre}
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Sin asignar</span>
                  )}
                </td>

                {/* Sucursal */}
                <td className="py-4 px-4 font-semibold text-slate-700">
                  {r.sucursalNombre || "Sucursal Principal"}
                </td>

                {/* Estado */}
                <td className="py-4 px-4">
                  {r.estado === "confirmada" ? (
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-2.5 py-1 rounded-full text-[11px] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Confirmada
                    </span>
                  ) : r.estado === "cancelada" ? (
                    <span className="bg-red-100 text-red-800 border border-red-200 font-bold px-2.5 py-1 rounded-full text-[11px] inline-flex items-center gap-1">
                      <XCircle className="w-3 h-3 text-red-600" />
                      Cancelada
                    </span>
                  ) : r.estado === "completada" ? (
                    <span className="bg-blue-100 text-blue-800 border border-blue-200 font-bold px-2.5 py-1 rounded-full text-[11px]">
                      Completada / Sentado
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-800 border border-amber-300 font-bold px-2.5 py-1 rounded-full text-[11px] inline-flex items-center gap-1">
                      <Clock3 className="w-3 h-3 text-amber-600" />
                      Pendiente
                    </span>
                  )}
                </td>

                {/* Acciones */}
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {r.estado !== "completada" && r.estado !== "cancelada" && (
                      <button
                        disabled={procesandoId === r._id}
                        onClick={() => onSentar ? onSentar(r._id, r.mesaId) : onCambiarEstado(r._id, "completada")}
                        className="bg-[#006847] hover:bg-[#005137] text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors shadow-xs"
                      >
                        Sentar
                      </button>
                    )}

                    {r.estado !== "confirmada" && r.estado !== "completada" && (
                      <button
                        disabled={procesandoId === r._id}
                        onClick={() => onCambiarEstado(r._id, "confirmada")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors shadow-xs"
                      >
                        Confirmar
                      </button>
                    )}

                    {puedeCancelar && r.estado !== "cancelada" && (
                      <button
                        disabled={procesandoId === r._id}
                        onClick={() => onCambiarEstado(r._id, "cancelada")}
                        className="bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 border border-slate-200 font-bold px-3 py-1.5 rounded-lg text-xs transition-colors"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
