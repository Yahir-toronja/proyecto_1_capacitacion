"use client";

import { Store, Plus } from "lucide-react";

interface SucursalesHeaderProps {
  nombreFranquicia?: string;
  totalSucursales: number;
  puedeCrear?: boolean;
  onAbrirNuevo: () => void;
}

export function SucursalesHeader({
  nombreFranquicia,
  totalSucursales,
  puedeCrear = true,
  onAbrirNuevo,
}: SucursalesHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Store className="w-6 h-6 text-[#006847]" />
          Mis Sucursales — {nombreFranquicia || "Mi Negocio"}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Administra tus unidades, configura horarios, teléfonos, capacidades y estado en línea.
        </p>
      </div>

      <div className="flex items-center gap-3 self-start sm:self-auto">
        <span className="bg-emerald-50 text-[#006847] text-xs font-bold px-3 py-2 rounded-xl border border-emerald-200">
          {totalSucursales} {totalSucursales === 1 ? "Unidad" : "Unidades"}
        </span>

        {puedeCrear && (
          <button
            onClick={onAbrirNuevo}
            className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Sucursal</span>
          </button>
        )}
      </div>
    </div>
  );
}
