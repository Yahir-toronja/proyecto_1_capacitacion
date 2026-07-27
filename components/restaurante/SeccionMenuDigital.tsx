"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { BookOpen, Utensils, Tag } from "lucide-react";
import Image from "next/image";

interface SeccionMenuDigitalProps {
  sucursalId?: string;
}

export function SeccionMenuDigital({ sucursalId }: SeccionMenuDigitalProps) {
  const isRealId = sucursalId && sucursalId.length > 10;
  const menuData = useQuery(
    api.menu.listarPorSucursal,
    isRealId ? { sucursalId: sucursalId as Id<"sucursales"> } : "skip"
  );

  const platillos = menuData || [];

  return (
    <div id="menu" className="space-y-6 border-t border-slate-100 pt-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#006847]" />
            Carta y Menú Digital
          </h2>
          <p className="text-xs text-slate-500 mt-1">Platillos y especialidades oficiales preparadas al momento</p>
        </div>
        {platillos.length > 0 && (
          <span className="text-[#006847] text-xs font-bold px-3 py-1 rounded-full">
            {platillos.length} {platillos.length === 1 ? "platillo disponible" : "platillos disponibles"}
          </span>
        )}
      </div>

      {platillos.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 text-center space-y-2">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 mx-auto shadow-2xs">
            <Utensils className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-700">Carta en actualización</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            El restaurante se encuentra incorporando sus platillos oficiales al menú digital.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {platillos.map((item) => (
            <div
              key={item._id}
              className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex gap-4 overflow-hidden group"
            >
              {item.urlImagen ? (
                <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <Image
                    src={item.urlImagen}
                    alt={item.nombre}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ) : (
                <div className="w-24 h-24 rounded-xl bg-emerald-50 border border-emerald-100 text-[#006847] flex flex-col items-center justify-center shrink-0">
                  <Utensils className="w-6 h-6 mb-1" />
                  <span className="text-[9px] font-bold">Sin foto</span>
                </div>
              )}

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-slate-900 text-sm truncate">{item.nombre}</h3>
                    <span className="font-black text-[#006847] text-sm shrink-0  px-2 py-0.5 rounded-lg">
                      ${item.precioSucursal.toFixed(2)}
                    </span>
                  </div>
                  {item.descripcion && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {item.descripcion}
                    </p>
                  )}
                </div>

                {item.ingredientes && (
                  <div className="pt-2 flex items-center gap-1 text-[10px] text-slate-400">
                    <Tag className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span className="truncate">{item.ingredientes}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
