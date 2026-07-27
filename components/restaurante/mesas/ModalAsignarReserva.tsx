"use client";

import { useState } from "react";
import { X, Calendar, User, Phone, CheckCircle2, AlertCircle } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface ModalAsignarReservaProps {
  mesa: {
    _id: Id<"mesas">;
    idNumero: string;
    tipoMesa: string;
    capacidad: number;
    sucursalId: Id<"sucursales">;
  };
  reservasDisponibles: Array<{
    _id: Id<"reservas">;
    nombre: string;
    telefono?: string;
    numeroPersonas: number;
    fecha: number;
    estado: string;
  }>;
  procesando: boolean;
  onClose: () => void;
  onConfirmar: (reservaId: Id<"reservas">) => Promise<void>;
}

export function ModalAsignarReserva({
  mesa,
  reservasDisponibles,
  procesando,
  onClose,
  onConfirmar,
}: ModalAsignarReservaProps) {
  const [reservaId, setReservaId] = useState<string>(
    reservasDisponibles[0]?._id || ""
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleAssign() {
    if (!reservaId) {
      setErrorMsg("Selecciona una reservación válida.");
      return;
    }
    try {
      setErrorMsg(null);
      await onConfirmar(reservaId as Id<"reservas">);
    } catch (e: unknown) {
      console.error(e);
      const msg = e instanceof Error ? e.message : "Error al asignar la reservación.";
      setErrorMsg(msg);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden my-8 border border-slate-100 space-y-4">
        {/* Header */}
        <div className="bg-[#004d34] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-bold">
              <Calendar className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">
                Asignar Reservación a {mesa.idNumero}
              </h3>
              <p className="text-xs text-emerald-200">
                Capacidad: {mesa.capacidad} personas ({mesa.tipoMesa})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {reservasDisponibles.length === 0 ? (
            <div className="text-center p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-500">
              <p className="font-bold text-slate-800 text-sm">No hay reservaciones pendientes</p>
              <p>No existen solicitudes de reservación activas para esta sucursal en este momento.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Selecciona la Reservación a Asignar *
              </label>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {reservasDisponibles.map((r) => {
                  const selected = reservaId === r._id;
                  const fechaFormat = new Date(r.fecha).toLocaleString("es-MX", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  return (
                    <div
                      key={r._id}
                      onClick={() => setReservaId(r._id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selected
                          ? "border-[#006847] bg-emerald-50/50 ring-1 ring-[#006847]"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#006847]" />
                          {r.nombre}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-3">
                          <span>{r.numeroPersonas} personas</span>
                          <span>•</span>
                          <span>{fechaFormat}</span>
                        </p>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          selected
                            ? "bg-[#006847] border-[#006847] text-white"
                            : "border-slate-300"
                        }`}
                      >
                        {selected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={procesando || reservasDisponibles.length === 0}
              onClick={handleAssign}
              className="px-5 py-2.5 rounded-xl bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
            >
              {procesando ? (
                <span>Asignando...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar Asignación</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
