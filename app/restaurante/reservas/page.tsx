"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";
import { CalendarCheck, Filter, Plus } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { FiltroSucursales } from "@/components/restaurante/reservas/FiltroSucursales";
import { TablaReservas, ReservaItem } from "@/components/restaurante/reservas/TablaReservas";
import { ModalNuevaReserva } from "@/components/restaurante/reservas/ModalNuevaReserva";

export default function ReservasRestaurantePage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const [sucursalSeleccionada, setSucursalSeleccionada] = useState<string>("todas");
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");
  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [modalNuevaOpen, setModalNuevaOpen] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const franquicia = usuarioConvex?.personal?.franquicia;
  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esStaff = rol === "staff";
  const misSucursales =
    datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  const reservasConvex = useQuery(
    api.reservas.listarPorFranquicia,
    franquicia?._id ? { franquiciaId: franquicia._id } : "skip"
  );

  const cambiarEstadoReserva = useMutation(api.reservas.cambiarEstado);
  const sentarReserva = useMutation(api.reservas.sentarReserva);
  const crearReserva = useMutation(api.reservas.crearReserva);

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

  async function handleSentarReserva(reservaId: Id<"reservas">, mesaId?: Id<"mesas">) {
    setProcesandoId(reservaId);
    try {
      await sentarReserva({ reservaId, mesaId });
    } catch (e) {
      console.error(e);
      alert("Error al sentar los comensales. Asegúrate de asignar una mesa primero.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleCrearNuevaReservaSubmit(datos: {
    sucursalId: Id<"sucursales">;
    nombre: string;
    telefono?: string;
    correo?: string;
    numeroPersonas: number;
    fecha: number;
    nota?: string;
  }) {
    setGuardando(true);
    try {
      await crearReserva({
        sucursalId: datos.sucursalId,
        nombre: datos.nombre,
        telefono: datos.telefono,
        correo: datos.correo,
        numeroPersonas: datos.numeroPersonas,
        fecha: datos.fecha,
        nota: datos.nota,
      });
      setModalNuevaOpen(false);
    } catch (e) {
      console.error(e);
      alert("Error al crear la reservación.");
    } finally {
      setGuardando(false);
    }
  }

  const listaReservas: ReservaItem[] = (reservasConvex || []).map((r: Record<string, unknown> & { _id: Id<"reservas">; nombre: string; correo?: string; telefono?: string; fecha: number; numeroPersonas: number; estado: "pendiente" | "confirmada" | "cancelada" | "completada"; sucursalId: Id<"sucursales">; sucursalNombre: string; mesaId?: Id<"mesas">; mesaNombre?: string; nota?: string }) => ({
    _id: r._id,
    nombreCliente: r.nombre,
    correoCliente: r.correo || "Sin correo",
    telefonoCliente: r.telefono || "Sin teléfono",
    fecha: new Date(r.fecha).toLocaleDateString("es-MX", {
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
    notas: r.nota,
    sucursalNombre: r.sucursalNombre,
    mesaId: r.mesaId,
    mesaNombre: r.mesaNombre,
  }));

  const reservasFiltradas = listaReservas.filter((r) => {
    if (sucursalSeleccionada !== "todas" && r.sucursalNombre !== misSucursales.find(s => s._id === sucursalSeleccionada)?.nombre) return false;
    if (filtroEstado !== "todos" && r.estado !== filtroEstado) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header de Reservaciones */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-[#006847]" />
            Gestión de Reservaciones — {franquicia?.nombre || "Mi Negocio"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Revisa, confirma, asigna mesa y sienta a tus comensales en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setModalNuevaOpen(true)}
            className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Reserva Manual</span>
          </button>

          <FiltroSucursales
            sucursales={misSucursales}
            sucursalSeleccionada={sucursalSeleccionada}
            onSeleccionar={setSucursalSeleccionada}
          />
        </div>
      </div>

      {/* Barra de Filtros Rápidos por Estado */}
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2 text-xs font-semibold overflow-x-auto">
        <span className="text-slate-400 flex items-center gap-1 mr-2 shrink-0">
          <Filter className="w-3.5 h-3.5" /> Estado:
        </span>
        {[
          { id: "todos", label: "Todas" },
          { id: "pendiente", label: "Pendientes" },
          { id: "confirmada", label: "Confirmadas" },
          { id: "completada", label: "Sentadas / Completadas" },
          { id: "cancelada", label: "Canceladas" },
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

      {/* Tabla de Reservaciones en Tiempo Real */}
      <TablaReservas
        reservas={reservasFiltradas}
        procesandoId={procesandoId}
        puedeCancelar={!esStaff}
        onCambiarEstado={handleCambiarEstado}
        onSentar={handleSentarReserva}
      />

      {/* Modal Nueva Reserva Manual */}
      {modalNuevaOpen && (
        <ModalNuevaReserva
          sucursales={misSucursales}
          guardando={guardando}
          onClose={() => setModalNuevaOpen(false)}
          onSubmit={handleCrearNuevaReservaSubmit}
        />
      )}
    </div>
  );
}
