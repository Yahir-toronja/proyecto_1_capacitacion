"use client";

import { useState } from "react";
import { Plus, X, CheckCircle2, AlertCircle, LayoutGrid } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface ModalAgregarMesaProps {
  sucursales: Array<{ _id: Id<"sucursales">; nombre: string; ciudad: string }>;
  guardando: boolean;
  onClose: () => void;
  onSubmit: (datos: {
    sucursalId: Id<"sucursales">;
    idNumero: string;
    capacidad: number;
    tipoMesa: string;
  }) => Promise<void>;
}

export function ModalAgregarMesa({
  sucursales,
  guardando,
  onClose,
  onSubmit,
}: ModalAgregarMesaProps) {
  const [sucursalId, setSucursalId] = useState<string>(sucursales[0]?._id || "");
  const [idNumero, setIdNumero] = useState("");
  const [capacidad, setCapacidad] = useState<number>(4);
  const [tipoMesa, setTipoMesa] = useState("Salón Principal");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sucursalId || !idNumero.trim()) {
      setErrorMsg("Debes seleccionar una sucursal e ingresar el identificador de la mesa.");
      return;
    }

    try {
      setErrorMsg(null);
      await onSubmit({
        sucursalId: sucursalId as Id<"sucursales">,
        idNumero: idNumero.trim(),
        capacidad: Number(capacidad) || 2,
        tipoMesa: tipoMesa.trim() || "Salón Principal",
      });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Ocurrió un error al registrar la mesa.";
      setErrorMsg(msg);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden my-8 border border-slate-100">
        {/* Header */}
        <div className="bg-[#004d34] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white font-bold">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">Agregar Nueva Mesa</h3>
              <p className="text-xs text-emerald-200">
                Registra una nueva mesa física en la distribución del restaurante.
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

        {/* Formulario */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Sucursal *
            </label>
            <select
              value={sucursalId}
              onChange={(e) => setSucursalId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
            >
              {sucursales.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.nombre} ({s.ciudad})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Identificador / Número de Mesa *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Mesa 1, Mesa VIP, Terraza 3, Barra 2"
              value={idNumero}
              onChange={(e) => setIdNumero(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Capacidad (Pax) *
              </label>
              <input
                type="number"
                min={1}
                max={50}
                required
                value={capacidad}
                onChange={(e) => setCapacidad(Number(e.target.value) || 2)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Zona / Área *
              </label>
              <select
                value={tipoMesa}
                onChange={(e) => setTipoMesa(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              >
                <option value="Salón Principal">Salón Principal</option>
                <option value="Terraza">Terraza Exterior</option>
                <option value="Bar">Barra / Bar</option>
                <option value="VIP">Zona VIP / Privada</option>
                <option value="Patio">Patio Interior</option>
              </select>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              La mesa se creará automáticamente en estado <strong>Disponible</strong> lista para recibir clientes o reservaciones.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-5 py-2.5 rounded-xl bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              {guardando ? (
                <span>Guardando...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Registrar Mesa</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
