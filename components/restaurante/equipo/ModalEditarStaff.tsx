"use client";

import { useState } from "react";
import { UserCheck, X, CheckCircle2, AlertCircle } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { MiembroStaff } from "./TablaStaff";

interface ModalEditarStaffProps {
  miembro: MiembroStaff;
  sucursales: Array<{ _id: Id<"sucursales">; nombre: string; ciudad: string }>;
  bloquearSucursal?: boolean;
  guardando: boolean;
  onClose: () => void;
  onSubmit: (datos: {
    personalId: Id<"personal">;
    sucursalId?: Id<"sucursales">;
    rol: "dueno_franquicia" | "encargado" | "staff";
  }) => Promise<void>;
}

export function ModalEditarStaff({
  miembro,
  sucursales,
  bloquearSucursal = false,
  guardando,
  onClose,
  onSubmit,
}: ModalEditarStaffProps) {
  const [sucursalId, setSucursalId] = useState<string>(miembro.sucursalId || "");
  const [rol, setRol] = useState<"dueno_franquicia" | "encargado" | "staff">(miembro.rol);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setErrorMsg(null);
      await onSubmit({
        personalId: miembro._id,
        sucursalId: sucursalId ? (sucursalId as Id<"sucursales">) : undefined,
        rol,
      });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Ocurrio un error al actualizar los datos del colaborador.";
      setErrorMsg(msg);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden my-8 border border-slate-200">
        <div className="bg-[#004d34] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center text-white font-bold">
              <UserCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">Editar Asignación de Staff</h3>
              <p className="text-xs text-emerald-200">
                {miembro.usuario?.nombre || "Colaborador"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Sucursal Asignada {bloquearSucursal ? "(Fija)" : ""}</label>
            <select
              value={sucursalId}
              disabled={bloquearSucursal}
              onChange={(e) => setSucursalId(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 font-bold text-slate-900 focus:outline-none focus:border-[#006847] disabled:bg-slate-100 disabled:text-slate-500 cursor-pointer"
            >
              {!bloquearSucursal && (
                <option value="">Sin restringir — Nivel Corporativo (Todas las sucursales)</option>
              )}
              {sucursales.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.nombre} ({s.ciudad})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Rol Operativo Asignado</label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value as "dueno_franquicia" | "encargado" | "staff")}
              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 font-bold text-slate-900 focus:outline-none focus:border-[#006847] cursor-pointer"
            >
              <option value="staff">Staff / Personal Operativo</option>
              <option value="encargado">Encargado de Local / Sucursal</option>
              {!bloquearSucursal && (
                <option value="dueno_franquicia">Administrador Corporativo (Global)</option>
              )}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="px-5 py-2.5 rounded-xl bg-[#006847] hover:bg-[#005137] text-white font-bold transition-all shadow-sm flex items-center gap-2">
              {guardando ? <span>Guardando...</span> : <><CheckCircle2 className="w-4 h-4" /><span>Guardar Cambios</span></>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
