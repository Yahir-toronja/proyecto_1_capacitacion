"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { useUser } from "@clerk/nextjs";
import { api } from "@/convex/_generated/api";
import { Calendar, Clock, MapPin, Users, Utensils, CheckCircle2, LayoutGrid, Clock3, XCircle } from "lucide-react";

export default function ReservasUsuarioPage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );

  const [filtro, setFiltro] = useState<"proximas" | "pasadas">("proximas");

  const reservasConvex = useQuery(
    api.reservas.listarPorCliente,
    usuarioConvex?._id || user?.primaryEmailAddress?.emailAddress
      ? {
          clienteId: usuarioConvex?._id,
          correo: user?.primaryEmailAddress?.emailAddress,
        }
      : "skip"
  );

  const listaReservas = (reservasConvex || []).map((r: Record<string, unknown> & { _id: string; sucursalNombre?: string; ciudad?: string; direccion?: string; fecha: number; hora?: string; numeroPersonas: number; estado: string; mesaNombre?: string }) => ({
    id: r._id,
    restaurante: r.sucursalNombre,
    ciudad: r.ciudad,
    direccion: r.direccion,
    fechaMs: r.fecha,
    fecha: new Date(r.fecha).toLocaleDateString("es-MX", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    hora: new Date(r.fecha).toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    personas: r.numeroPersonas,
    estado: r.estado,
    mesaNombre: r.mesaNombre,
  }));

  const ahora = Date.now();
  const reservacionesPróximas = listaReservas.filter((r) => r.fechaMs >= ahora && r.estado !== "cancelada");
  const reservacionesPasadas = listaReservas.filter((r) => r.fechaMs < ahora || r.estado === "cancelada" || r.estado === "completada");

  const listaActual = filtro === "proximas" ? reservacionesPróximas : reservacionesPasadas;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="border-b border-gray-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Mis Reservaciones
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Consulta en tiempo real el estado de tus solicitudes de mesa y tu historial de visitas.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2 rounded-none transition-colors self-start sm:self-auto"
        >
          <Utensils className="w-3.5 h-3.5" />
          Nueva Reservación
        </Link>
      </div>

      {/* Tabs Filtro */}
      <div className="flex border-b border-gray-200 gap-6">
        <button
          onClick={() => setFiltro("proximas")}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 ${
            filtro === "proximas"
              ? "border-[#006847] text-[#006847]"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          Próximas ({reservacionesPróximas.length})
        </button>
        <button
          onClick={() => setFiltro("pasadas")}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 ${
            filtro === "pasadas"
              ? "border-[#006847] text-[#006847]"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          Historial / Pasadas ({reservacionesPasadas.length})
        </button>
      </div>

      {/* Lista de Reservaciones */}
      {listaActual.length === 0 ? (
        <div className="bg-gray-50 border border-dashed border-gray-300 p-12 text-center rounded-none space-y-4">
          <div className="w-12 h-12 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-bold text-gray-900">
              {filtro === "proximas"
                ? "No tienes reservaciones próximas activas"
                : "No hay reservaciones en tu historial"}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Encuentra los mejores restaurantes en tu ciudad y asegura tu mesa en segundos con RestoCloud.
            </p>
          </div>
          <Link
            href="/"
            className="inline-block bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-6 py-2.5 rounded-none transition-colors"
          >
            Explorar Restaurantes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {listaActual.map((res) => (
            <div
              key={res.id}
              className="border border-gray-200 bg-white p-5 rounded-none flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-gray-300 transition-all shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 uppercase tracking-wider rounded ${
                      res.estado === "confirmada"
                        ? "bg-emerald-100 text-[#006847]"
                        : res.estado === "completada"
                        ? "bg-blue-100 text-blue-800"
                        : res.estado === "cancelada"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {res.estado === "confirmada" && "Confirmada"}
                    {res.estado === "completada" && "Completada / Sentado"}
                    {res.estado === "cancelada" && "Cancelada"}
                    {res.estado === "pendiente" && "Pendiente de Confirmación"}
                  </span>
                  <h4 className="text-base font-bold text-gray-900">{res.restaurante}</h4>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
                  <span className="flex items-center gap-1 font-semibold text-gray-900">
                    <Calendar className="w-3.5 h-3.5 text-[#006847]" />
                    {res.fecha}
                  </span>
                  <span className="flex items-center gap-1 text-[#006847] font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    {res.hora}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-gray-500" />
                    {res.personas} personas
                  </span>
                  {res.mesaNombre && (
                    <span className="flex items-center gap-1 text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                      <LayoutGrid className="w-3.5 h-3.5 text-[#006847]" />
                      Mesa: {res.mesaNombre}
                    </span>
                  )}
                  {res.ciudad && (
                    <span className="flex items-center gap-1 text-gray-400">
                      <MapPin className="w-3.5 h-3.5" />
                      {res.ciudad} ({res.direccion})
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
