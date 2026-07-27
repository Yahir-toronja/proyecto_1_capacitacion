"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Users, ShieldCheck, ShieldAlert, UserCheck, Shield, Key } from "lucide-react";
import Link from "next/link";

export default function AdminRolesPage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const usuariosLista = useQuery(api.usuarios.verUsuario);



  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-600" />
            Administración de Usuarios y Roles
          </h1>
        </div>

       
      </div>

      {/* Lista de Usuarios Registrados */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-base">Directorio de Cuentas Convex</h3>
          <span className="text-xs text-slate-500 font-medium">
            Total: {usuariosLista?.length || 0} usuarios
          </span>
        </div>

        {usuariosLista === undefined ? (
          <div className="p-8 text-center text-sm text-slate-500">Cargando directorio de usuarios...</div>
        ) : usuariosLista.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No hay usuarios registrados aún.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {usuariosLista.map((u) => (
              <div key={u._id} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-700 font-bold">
                    {u.nombre ? u.nombre[0].toUpperCase() : "U"}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{u.nombre || "Usuario RestoCloud"}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div>
                    {u.rolGlobal === "admin_sistema" && (
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200 uppercase">
                        <Shield className="w-3.5 h-3.5 text-amber-600" />
                        Super Administrador
                      </span>
                    )}
                    {u.rolGlobal === "soporte" && (
                      <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-800 text-xs font-bold px-3 py-1 rounded-full border border-blue-200 uppercase">
                        <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                        Soporte Técnico
                      </span>
                    )}
                    {(!u.rolGlobal || u.rolGlobal === "cliente") && (
                      <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1 rounded-full uppercase">
                        Cliente RestoCloud
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-slate-400 font-medium">
                    {u.telefono || "Sin teléfono registrado"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
