"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { aprobarSolicitudAction, rechazarSolicitudAction } from "@/app/admin/actions";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { ShieldAlert, ShieldCheck, FileCheck2, ArrowLeft, Loader2, Building, Mail, Phone, MapPin, XCircle } from "lucide-react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const { user } = useUser();
  const solicitudes = useQuery(api.admin.obtenerSolicitudesPendientes);
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const [procesando, setProcesando] = useState<string | null>(null);



  async function handleAprobar(franquiciaId: string, nombre: string, correo: string) {
    if (!confirm(`¿Estás seguro de aprobar a ${nombre}? Se creará una cuenta de Clerk para este usuario.`)) return;
    
    setProcesando(franquiciaId);
    try {
      const resultado = await aprobarSolicitudAction(franquiciaId, nombre, correo);
      if (resultado.success) {
        alert(resultado.mensaje);
      } else {
        alert("Error: " + resultado.error);
      }
    } catch {
      alert("Ocurrió un error inesperado al procesar la solicitud.");
    } finally {
      setProcesando(null);
    }
  }

  async function handleRechazar(franquiciaId: string, nombre: string) {
    if (!confirm(`¿Estás seguro de rechazar la solicitud de ${nombre}?`)) return;

    setProcesando(franquiciaId);
    try {
      const resultado = await rechazarSolicitudAction(franquiciaId);
      if (resultado.success) {
        alert(resultado.mensaje);
      } else {
        alert("Error: " + resultado.error);
      }
    } catch {
      alert("Ocurrió un error inesperado al rechazar la solicitud.");
    } finally {
      setProcesando(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Aprobación de Franquicias</h1>
          <p className="text-sm text-slate-500 mt-1">Revisa y procesa las solicitudes entrantes de B2B.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-100">
            {solicitudes?.length || 0} Pendientes
          </span>
        </div>
      </div>

      {solicitudes === undefined ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          <span className="text-sm font-medium">Cargando solicitudes...</span>
        </div>
      ) : solicitudes.length === 0 ? (
        <div className="bg-white border border-slate-200 p-12 text-center rounded-3xl shadow-sm max-w-2xl mx-auto mt-12">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl text-emerald-500 flex items-center justify-center mx-auto mb-4">
            <FileCheck2 className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Todo al día</h3>
          <p className="text-sm text-slate-500">
            No hay solicitudes pendientes. Todas las franquicias registradas han sido revisadas y procesadas correctamente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {solicitudes.map((sol) => (
            <div key={sol._id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
              <div className="flex flex-col lg:flex-row gap-6 justify-between">
                
                {/* Info Principal */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between lg:justify-start lg:gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{sol.nombre}</h2>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                          Plan {sol.plan}
                        </span>
                        <span className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                          ID: {sol._id.slice(-6)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {sol.comoAyudarte && (
                    <div className="bg-amber-50/50 border border-amber-100/50 p-3 rounded-xl text-sm text-slate-700">
                      <span className="font-semibold text-amber-800">Mensaje: </span>
                      "{sol.comoAyudarte}"
                    </div>
                  )}
                </div>

                {/* Info Contacto & Sucursal */}
                <div className="flex-1 flex flex-col sm:flex-row gap-6 lg:border-l lg:border-slate-100 lg:pl-6">
                  <div className="flex-1 space-y-3">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Representante</h4>
                    <div className="space-y-2 text-sm text-slate-600">
                      <p className="font-medium text-slate-900">{sol.nombreRepresentante || "No especificado"}</p>
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-slate-400" />
                        {sol.correo}
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-400" />
                        {sol.telefono}
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Primer Sucursal</h4>
                    {sol.sucursales.length > 0 ? (
                      <div className="space-y-2 text-sm text-slate-600">
                        <p className="font-medium text-slate-900 flex items-center gap-2">
                          <Building className="w-4 h-4 text-emerald-600" />
                          {sol.sucursales[0].nombre}
                        </p>
                        <p className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <span>{sol.sucursales[0].ciudad}, {sol.sucursales[0].estado}</span>
                        </p>
                        <p className="text-slate-500 text-xs bg-slate-50 inline-block px-2 py-1 rounded-md border border-slate-100 mt-1">
                          Capacidad: {sol.sucursales[0].capacidad} pax
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400 italic">No configuró sucursal</p>
                    )}
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex flex-col gap-2 justify-end lg:border-l lg:border-slate-100 lg:pl-6">
                  <button
                    onClick={() => handleAprobar(sol._id, sol.nombreRepresentante || sol.nombre, sol.correo)}
                    disabled={procesando === sol._id}
                    className="w-full lg:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm text-sm"
                  >
                    {procesando === sol._id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Procesando...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Aprobar Franquicia</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleRechazar(sol._id, sol.nombreRepresentante || sol.nombre)}
                    disabled={procesando === sol._id}
                    className="w-full lg:w-auto bg-red-50 hover:bg-red-100 text-red-600 font-medium px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm border border-red-200/60"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Rechazar Solicitud</span>
                  </button>

                  <p className="text-[11px] text-center text-slate-400 mt-1">
                    Al aprobar, se enviará invitación a Clerk.
                  </p>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
