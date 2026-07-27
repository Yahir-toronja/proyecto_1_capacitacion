"use client";

import { Store } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface FiltroSucursalesProps {
  sucursales: Array<{ _id: Id<"sucursales">; nombre: string }>;
  sucursalSeleccionada: string;
  onSeleccionar: (id: string) => void;
}

export function FiltroSucursales({
  sucursales,
  sucursalSeleccionada,
  onSeleccionar,
}: FiltroSucursalesProps) {
  if (sucursales.length <= 1) return null;

  return (
    <div className="flex items-center gap-2 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-sm w-full sm:w-auto">
      <Store className="w-4 h-4 text-[#006847] shrink-0 ml-2" />
      <select
        value={sucursalSeleccionada}
        onChange={(e) => onSeleccionar(e.target.value)}
        className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer pr-4"
      >
        <option value="todas">Todas las Sucursales ({sucursales.length})</option>
        {sucursales.map((s) => (
          <option key={s._id} value={s._id}>
            {s.nombre}
          </option>
        ))}
      </select>
    </div>
  );
}
