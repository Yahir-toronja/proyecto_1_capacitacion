"use client";

import { Store, Plus } from "lucide-react";

interface SucursalesEmptyStateProps {
  onAbrirNuevo: () => void;
}

export function SucursalesEmptyState({ onAbrirNuevo }: SucursalesEmptyStateProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm">
      <div className="w-12 h-12 bg-emerald-50 text-[#006847] rounded-full flex items-center justify-center mx-auto">
        <Store className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-base font-bold text-slate-800">Sin Sucursales Registradas</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
          Aún no has registrado ninguna sucursal para tu negocio. Haz clic en "Nueva Sucursal" para añadir la primera unidad operativa.
        </p>
      </div>
      <button
        onClick={onAbrirNuevo}
        className="inline-flex items-center gap-2 bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-sm"
      >
        <Plus className="w-4 h-4" />
        Crear Primera Sucursal
      </button>
    </div>
  );
}
