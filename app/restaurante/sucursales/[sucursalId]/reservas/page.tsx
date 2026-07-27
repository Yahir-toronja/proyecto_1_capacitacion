"use client";

import { use } from "react";
import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { CalendarCheck, Plus, ArrowLeft } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { TablaReservas, ReservaItem } from "@/components/restaurante/reservas/TablaReservas";
import { ModalNuevaReserva } from "@/components/restaurante/reservas/ModalNuevaReserva";

export default function SucursalReservasPage({
  params,
}: {
  params: Promise<{ sucursalId: string }>;
}) {
  const { sucursalId } = use(params);
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const idConvex = sucursalId as Id<"sucursales">;
  const sucursal = datosRed?.sucursales.find((s) => s._id === idConvex);
  const reservasConvex = useQuery(api.reservas.listarPorSucursal, { sucursalId: idConvex });

  const crearReserva = useMutation(api.reservas.crearReserva);
  const cambiarEstadoReserva = useMutation(api.reservas.cambiarEstado);
  const sentarReserva = useMutation(api.reservas.sentarReserva);

  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esStaff = rol === "staff";

  const [filtroEstado, setFiltroEstado] = useState<string>("todas");
  const [modalNuevaOpen, setModalNuevaOpen] = useState(false);

  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const rawReservas = (reservasConvex || []) as Array<Record<string, unknown> & { _id: Id<"reservas">; nombre?: string; correo?: string; telefono?: string; fecha: number; numeroPersonas: number; estado: "pendiente" | "confirmada" | "cancelada" | "completada"; sucursalId: Id<"sucursales">; sucursalNombre?: string; mesaId?: Id<"mesas">; mesaNombre?: string; nota?: string }>;

  const listaReservas: ReservaItem[] = rawReservas.map((r) => ({
    _id: r._id,
    nombreCliente: r.nombre || "Comensal",
    correoCliente: r.correo || "-",
    telefonoCliente: r.telefono || "-",
    fecha: typeof r.fecha === "number"
      ? new Date(r.fecha).toLocaleDateString("es-MX", { year: "numeric", month: "short", day: "numeric" })
      : String(r.fecha),
    hora: typeof r.fecha === "number"
      ? new Date(r.fecha).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })
      : "Sin hora",
    personas: r.numeroPersonas || 2,
    estado: r.estado,
    notas: r.nota,
    sucursalNombre: sucursal?.nombre,
    mesaId: r.mesaId,
    mesaNombre: r.mesaNombre,
  }));

  const reservasFiltradas = listaReservas.filter((r) => {
    if (filtroEstado === "activas") return r.estado === "pendiente" || r.estado === "confirmada";
    if (filtroEstado !== "todas") return r.estado === filtroEstado;
    return true;
  });

  async function handleCrearReservaSubmit(datos: {
    sucursalId: Id<"sucursales">;
    nombre: string;
    correo?: string;
    telefono?: string;
    numeroPersonas: number;
    fecha: number;
    nota?: string;
  }) {
    setGuardando(true);
    try {
      await crearReserva({
        sucursalId: datos.sucursalId,
        nombre: datos.nombre,
        correo: datos.correo,
        telefono: datos.telefono,
        numeroPersonas: datos.numeroPersonas,
        fecha: datos.fecha,
        nota: datos.nota,
      });
      setModalNuevaOpen(false);
    } catch (e) {
      console.error(e);
      alert("Error al registrar reservación.");
    } finally {
      setGuardando(false);
    }
  }

  async function handleCambiarEstado(
    reservaId: Id<"reservas">,
    nuevoEstado: "confirmada" | "cancelada" | "completada"
  ) {
    setProcesandoId(reservaId);
    try {
      await cambiarEstadoReserva({ reservaId, estado: nuevoEstado });
    } catch (e) {
      console.error(e);
      alert("Error al actualizar la reservación.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleSentarDirecto(reservaId: Id<"reservas">, mesaId?: Id<"mesas">) {
    if (!mesaId) {
      alert("Selecciona o asigna una mesa primero.");
      return;
    }
    setProcesandoId(reservaId);
    try {
      await sentarReserva({ reservaId, mesaId });
    } catch (e) {
      console.error(e);
      alert("Error al sentar a los comensales.");
    } finally {
      setProcesandoId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <Link
            href={`/restaurante/sucursales/${idConvex}`}
            className="text-xs font-bold text-slate-500 hover:text-[#006847] flex items-center gap-1 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a {sucursal?.nombre || "Sucursal"}
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-[#006847]" />
            Reservaciones de Comensales — {sucursal?.nombre || "Sucursal"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Administra las reservaciones recibidas por la app o vía telefónica para esta sucursal.
          </p>
        </div>

        <button
          onClick={() => setModalNuevaOpen(true)}
          className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Registrar Reserva</span>
        </button>
      </div>

      {/* Tabs Filtro */}
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-xs font-semibold overflow-x-auto">
        <span className="text-slate-400 mr-2">Filtrar:</span>
        {[
          { id: "activas", label: `Pendientes y Confirmadas (${listaReservas.filter((r) => r.estado === "pendiente" || r.estado === "confirmada").length})` },
          { id: "completada", label: "Completadas / Sentados" },
          { id: "cancelada", label: "Canceladas" },
          { id: "todas", label: "Historial Completo" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFiltroEstado(tab.id)}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              filtroEstado === tab.id
                ? "bg-[#006847] text-white font-bold shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tabla de Reservaciones */}
      <TablaReservas
        reservas={reservasFiltradas}
        procesandoId={procesandoId}
        puedeCancelar={!esStaff}
        onCambiarEstado={handleCambiarEstado}
        onSentar={handleSentarDirecto}
      />

      {/* Modal Nueva Reserva */}
      {modalNuevaOpen && sucursal && (
        <ModalNuevaReserva
          sucursales={[sucursal as unknown as { _id: Id<"sucursales">; nombre: string; ciudad: string }]}
          guardando={guardando}
          onClose={() => setModalNuevaOpen(false)}
          onSubmit={handleCrearReservaSubmit}
        />
      )}
    </div>
  );
}
