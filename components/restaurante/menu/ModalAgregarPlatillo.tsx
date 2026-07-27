"use client";

import { useState } from "react";
import { X, Utensils, CheckCircle2, AlertCircle } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export interface PlatilloEditarItem {
  _id: Id<"menu">;
  nombre: string;
  precio: number;
  descripcion?: string;
  urlImagen?: string;
  ingredientes?: string | string[];
  activo?: boolean;
}

interface ModalAgregarPlatilloProps {
  franquiciaId: Id<"franquicias">;
  sucursales: Array<{ _id: Id<"sucursales">; nombre: string; ciudad: string }>;
  platilloEditar?: PlatilloEditarItem | null;
  guardando: boolean;
  onClose: () => void;
  onSubmit: (datos: {
    nombre: string;
    precio: number;
    descripcion?: string;
    urlImagen?: string;
    ingredientes?: string;
    sucursalId?: Id<"sucursales">;
    platilloId?: Id<"menu">;
    activo?: boolean;
  }) => Promise<void>;
}

export function ModalAgregarPlatillo({
  franquiciaId,
  sucursales,
  platilloEditar,
  guardando,
  onClose,
  onSubmit,
}: ModalAgregarPlatilloProps) {
  const [nombre, setNombre] = useState(platilloEditar?.nombre || "");
  const [precio, setPrecio] = useState<number | "">(platilloEditar?.precio ?? "");
  const [descripcion, setDescripcion] = useState(platilloEditar?.descripcion || "");
  const [urlImagen, setUrlImagen] = useState(platilloEditar?.urlImagen || "");
  const [ingredientes, setIngredientes] = useState(
    Array.isArray(platilloEditar?.ingredientes)
      ? platilloEditar.ingredientes.join(", ")
      : platilloEditar?.ingredientes || ""
  );
  const [sucursalId, setSucursalId] = useState<string>("");
  const [activo, setActivo] = useState<boolean>(platilloEditar?.activo ?? true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim() || precio === "" || Number(precio) <= 0) {
      setErrorMsg("Ingresa un nombre y un precio válido mayor a 0.");
      return;
    }

    try {
      setErrorMsg(null);
      await onSubmit({
        nombre: nombre.trim(),
        precio: Number(precio),
        descripcion: descripcion.trim() || undefined,
        urlImagen: urlImagen.trim() || undefined,
        ingredientes: ingredientes.trim() || undefined,
        sucursalId: sucursalId ? (sucursalId as Id<"sucursales">) : undefined,
        platilloId: platilloEditar?._id,
        activo,
      });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Error al guardar el platillo.";
      setErrorMsg(msg);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden my-8 border border-slate-100">
        {/* Header */}
        <div className="bg-[#004d34] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-bold">
              <Utensils className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">
                {platilloEditar ? "Editar Platillo" : "Agregar Platillo al Menú"}
              </h3>
              <p className="text-xs text-emerald-200">
                Registra opciones en la carta digital del restaurante.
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
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nombre del Platillo *</label>
            <input
              type="text"
              required
              placeholder="Ej. Hamburguesa Artesanal con Queso"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Precio ($ MXN) *</label>
              <input
                type="number"
                step="0.50"
                min="1"
                required
                placeholder="185.00"
                value={precio}
                onChange={(e) => setPrecio(e.target.value ? Number(e.target.value) : "")}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Disponibilidad</label>
              <select
                value={activo ? "true" : "false"}
                onChange={(e) => setActivo(e.target.value === "true")}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
              >
                <option value="true">Disponible</option>
                <option value="false">Agotado / Pausado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Descripción corta</label>
            <textarea
              rows={2}
              placeholder="200g de carne angus, queso cheddar fundido y papas sazonadas"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Ingredientes Principales</label>
            <input
              type="text"
              placeholder="Carne, Queso, Lechuga, Tomate, Papas"
              value={ingredientes}
              onChange={(e) => setIngredientes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">URL de la Imagen (Opcional)</label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/photo-..."
              value={urlImagen}
              onChange={(e) => setUrlImagen(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-5 py-2.5 rounded-xl bg-[#006847] hover:bg-[#005137] text-white font-bold transition-all shadow-sm flex items-center gap-2"
            >
              {guardando ? (
                <span>Guardando...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{platilloEditar ? "Guardar Cambios" : "Agregar Platillo"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
