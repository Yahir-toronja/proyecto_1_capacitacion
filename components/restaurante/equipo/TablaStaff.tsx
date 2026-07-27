"use client";

import { User, Store, Shield, Phone, Mail, Trash2, Edit } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export interface MiembroStaff {
  _id: Id<"personal">;
  usuarioId: Id<"usuarios">;
  franquiciaId?: Id<"franquicias">;
  sucursalId?: Id<"sucursales">;
  rol: "dueno_franquicia" | "encargado" | "staff";
  usuario?: {
    nombre: string;
    email: string;
    telefono?: string;
  } | null;
  sucursal?: {
    nombre: string;
    ciudad: string;
  } | null;
}

interface TablaStaffProps {
  miembros: MiembroStaff[];
  procesandoId?: string | null;
  onEditar: (miembro: MiembroStaff) => void;
  onRemover: (personalId: Id<"personal">, nombre: string) => void;
}

export function TablaStaff({
  miembros,
  procesandoId,
  onEditar,
  onRemover,
}: TablaStaffProps) {
  if (miembros.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-sm shadow-sm space-y-2">
        <div className="w-12 h-12 bg-emerald-50 text-[#006847] rounded-full flex items-center justify-center mx-auto mb-3">
          <User className="w-6 h-6" />
        </div>
        <p className="font-bold text-slate-800 text-base">Sin personal registrado</p>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          No hay miembros de staff registrados para la sucursal seleccionada. Haz clic en "Agregar Personal" para añadir un colaborador.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Colaborador / Usuario</th>
              <th className="py-3.5 px-4">Contacto</th>
              <th className="py-3.5 px-4">Sucursal Asignada</th>
              <th className="py-3.5 px-4">Rol Asignado</th>
              <th className="py-3.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {miembros.map((m) => (
              <tr key={m._id} className="hover:bg-slate-50/80 transition-colors">
                {/* Nombre y avatar */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#006847]/10 text-[#006847] font-extrabold flex items-center justify-center text-sm border border-[#006847]/20 shrink-0">
                      {m.usuario?.nombre ? m.usuario.nombre.substring(0, 2).toUpperCase() : "ST"}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{m.usuario?.nombre || "Usuario Invitado"}</p>
                      <span className="text-[10px] text-slate-400 block mt-0.5">ID: {m._id}</span>
                    </div>
                  </div>
                </td>

                {/* Email y teléfono */}
                <td className="py-4 px-4 font-medium text-slate-600">
                  <div className="space-y-0.5">
                    <p className="flex items-center gap-1.5 text-slate-800 font-semibold">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {m.usuario?.email || "Sin correo registrado"}
                    </p>
                    {m.usuario?.telefono && (
                      <p className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                        <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                        {m.usuario.telefono}
                      </p>
                    )}
                  </div>
                </td>

                {/* Sucursal asignada */}
                <td className="py-4 px-4">
                  {m.sucursal ? (
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">
                      <Store className="w-3.5 h-3.5 text-[#006847]" />
                      {m.sucursal.nombre} ({m.sucursal.ciudad})
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Todas las sucursales (Global)</span>
                  )}
                </td>

                {/* Rol */}
                <td className="py-4 px-4">
                  {m.rol === "dueno_franquicia" ? (
                    <span className="bg-[#004d34] text-white font-bold px-2.5 py-1 rounded-full text-[11px] inline-flex items-center gap-1">
                      <Shield className="w-3 h-3 text-emerald-300" />
                      Administrador Corporativo
                    </span>
                  ) : m.rol === "encargado" ? (
                    <span className="bg-emerald-50 text-[#006847] border border-emerald-200 font-bold px-2.5 py-1 rounded-full text-[11px] inline-flex items-center gap-1">
                      <Shield className="w-3 h-3 text-[#006847]" />
                      Encargado de Local
                    </span>
                  ) : (
                    <span className="bg-slate-100 text-slate-700 border border-slate-200 font-bold px-2.5 py-1 rounded-full text-[11px] inline-flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-500" />
                      Staff / Personal
                    </span>
                  )}
                </td>

                {/* Acciones */}
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEditar(m)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200 text-xs font-bold flex items-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5 text-slate-500" />
                      <span>Editar</span>
                    </button>

                    {m.rol !== "dueno_franquicia" && (
                      <button
                        disabled={procesandoId === m._id}
                        onClick={() => onRemover(m._id, m.usuario?.nombre || "este usuario")}
                        title="Remover personal"
                        className="p-2 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors border border-slate-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
