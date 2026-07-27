"use client";

import { Building, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { SucursalFormState } from "./types";

interface SucursalModalFormProps {
  formData: SucursalFormState;
  setFormData: React.Dispatch<React.SetStateAction<SucursalFormState>>;
  errorMsg: string | null;
  guardando: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SucursalModalForm({
  formData,
  setFormData,
  errorMsg,
  guardando,
  onClose,
  onSubmit,
}: SucursalModalFormProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 border border-slate-100">
        {/* Modal Header */}
        <div className="bg-[#004d34] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">
                {formData._id ? "Configurar Sucursal" : "Registrar Nueva Sucursal"}
              </h3>
              <p className="text-xs text-emerald-200">
                {formData._id
                  ? "Actualiza los parámetros operativos y de contacto."
                  : "Ingresa los datos para incorporar una nueva unidad."}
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

        {/* Modal Form */}
        <form onSubmit={onSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Nombre y Tipo de Comida */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nombre de Sucursal *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Sucursal Centro, Polanco, etc."
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tipo de Comida *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Tacos y Antojitos, Italiana, Mariscos"
                value={formData.tipoDeComida}
                onChange={(e) => setFormData({ ...formData, tipoDeComida: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>
          </div>

          {/* Descripción breve */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Descripción Breve
            </label>
            <input
              type="text"
              placeholder="Ej. Ambiente familiar con terraza y estacionamiento"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
            />
          </div>

          {/* Dirección */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Calle y Número (Dirección) *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Av. Reforma 123, Col. Juarez"
              value={formData.direccion}
              onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
            />
          </div>

          {/* Ciudad, Estado, C.P., País */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ciudad *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. CDMX"
                value={formData.ciudad}
                onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Estado *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. CDMX"
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                C.P.
              </label>
              <input
                type="text"
                placeholder="06600"
                value={formData.postal}
                onChange={(e) => setFormData({ ...formData, postal: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                País
              </label>
              <input
                type="text"
                placeholder="México"
                value={formData.pais}
                onChange={(e) => setFormData({ ...formData, pais: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>
          </div>

          {/* Teléfono, Horarios, Capacidad */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Teléfono
              </label>
              <input
                type="text"
                placeholder="Ej. 55 1234 5678"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Capacidad (Pax) *
              </label>
              <input
                type="number"
                min={1}
                max={1000}
                required
                value={formData.capacidad}
                onChange={(e) =>
                  setFormData({ ...formData, capacidad: Number(e.target.value) || 10 })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Precio Promedio
              </label>
              <select
                value={formData.precios}
                onChange={(e) => setFormData({ ...formData, precios: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
              >
                <option value="$">$ (Económico)</option>
                <option value="$$">$$ (Moderado)</option>
                <option value="$$$">$$$ (Gourmet)</option>
                <option value="$$$$">$$$$ (Exclusivo)</option>
              </select>
            </div>
          </div>

          {/* Horarios */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Horarios de Atención *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Lunes a Domingo: 12:00 - 23:00"
              value={formData.horarios}
              onChange={(e) => setFormData({ ...formData, horarios: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
            />
          </div>

          {/* Estado de Disponibilidad Inicial/Actual */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <label className="block text-xs font-bold text-slate-800">
              Estado de Disponibilidad en la Plataforma
            </label>
            <p className="text-[11px] text-slate-500">
              Determina si la sucursal estará visible y abierta para recibir comensales en la app.
            </p>
            <div className="flex items-center gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                <input
                  type="radio"
                  name="activo"
                  checked={formData.activo === true}
                  onChange={() => setFormData({ ...formData, activo: true })}
                  className="text-[#006847] focus:ring-[#006847]"
                />
                <span className="flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                  En Línea (Activa)
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                <input
                  type="radio"
                  name="activo"
                  checked={formData.activo === false}
                  onChange={() => setFormData({ ...formData, activo: false })}
                  className="text-slate-600 focus:ring-slate-500"
                />
                <span className="flex items-center gap-1 font-bold text-slate-700 bg-slate-200 px-2 py-0.5 rounded border border-slate-300">
                  <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                  Pausada (Fuera de Línea)
                </span>
              </label>
            </div>
          </div>

          {/* Actions Footer */}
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
                  <span>{formData._id ? "Guardar Cambios" : "Crear Sucursal"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
