"use client";

import { useState } from "react";
import { UserPlus, X, CheckCircle2, AlertCircle } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface ModalAgregarStaffProps {
  sucursales: Array<{ _id: Id<"sucursales">; nombre: string; ciudad: string }>;
  sucursalInicialId?: Id<"sucursales">;
  bloquearSucursal?: boolean;
  guardando: boolean;
  onClose: () => void;
  onSubmit: (datos: {
    nombre: string;
    email: string;
    telefono: string;
    sucursalId?: Id<"sucursales">;
    rol: "dueno_franquicia" | "encargado" | "staff";
  }) => Promise<void>;
}

export function ModalAgregarStaff({
  sucursales,
  sucursalInicialId,
  bloquearSucursal = false,
  guardando,
  onClose,
  onSubmit,
}: ModalAgregarStaffProps) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [sucursalId, setSucursalId] = useState<string>(
    sucursalInicialId || sucursales[0]?._id || ""
  );
  const [rol, setRol] = useState<"dueno_franquicia" | "encargado" | "staff">("staff");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) {
      setErrorMsg("El nombre y correo son requeridos.");
      return;
    }

    try {
      setErrorMsg(null);
      await onSubmit({
        nombre: nombre.trim(),
        email: email.trim(),
        telefono: telefono.trim(),
        sucursalId: sucursalId ? (sucursalId as Id<"sucursales">) : undefined,
        rol,
      });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Ocurrió un error al registrar el personal.";
      setErrorMsg(msg);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-8 border border-slate-200">
        {/* Modal Header */}
        <div className="bg-[#004d34] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center text-white font-bold">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">Agregar Nuevo Personal</h3>
              <p className="text-xs text-emerald-200">
                Asigna rol y sucursal a un colaborador de tu negocio.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nombre Completo *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Ana María Martínez"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Correo Electrónico *
            </label>
            <input
              type="email"
              required
              placeholder="ejemplo@restaurante.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Teléfono de Contacto
            </label>
            <input
              type="text"
              placeholder="Ej. 55 9876 5432"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Sucursal Asignada {bloquearSucursal ? "(Fija)" : "*"}
              </label>
              <select
                value={sucursalId}
                disabled={bloquearSucursal}
                onChange={(e) => setSucursalId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847] disabled:bg-slate-100 disabled:text-slate-500 cursor-pointer"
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
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Rol Operativo *
              </label>
              <select
                value={rol}
                onChange={(e) =>
                  setRol(e.target.value as "dueno_franquicia" | "encargado" | "staff")
                }
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847] cursor-pointer"
              >
                <option value="staff">Staff / Mesero / Cocina</option>
                <option value="encargado">Encargado de Local</option>
                {!bloquearSucursal && (
                  <option value="dueno_franquicia">Administrador Corporativo (Global)</option>
                )}
              </select>
            </div>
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
                  <span>Agregar Personal</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
