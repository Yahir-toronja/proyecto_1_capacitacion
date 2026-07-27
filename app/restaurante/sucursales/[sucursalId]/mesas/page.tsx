"use client";

import { use } from "react";
import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { LayoutGrid, Plus, Filter, ArrowLeft } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { TarjetaMesa, MesaItem } from "@/components/restaurante/mesas/TarjetaMesa";
import { ModalAgregarMesa } from "@/components/restaurante/mesas/ModalAgregarMesa";
import { ModalAsignarReserva } from "@/components/restaurante/mesas/ModalAsignarReserva";
import { ModalCrearComanda } from "@/components/restaurante/mesas/ModalCrearComanda";

export default function SucursalMesasPage({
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
  const mesasConvex = useQuery(api.mesas.listarPorSucursal, { sucursalId: idConvex });
  const reservasConvex = useQuery(api.reservas.listarPorSucursal, { sucursalId: idConvex });

  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esStaff = rol === "staff";

  const crearMesa = useMutation(api.mesas.crearMesa);
  const cambiarEstadoMesa = useMutation(api.mesas.cambiarEstadoMesa);
  const eliminarMesa = useMutation(api.mesas.eliminarMesa);
  const asignarMesa = useMutation(api.reservas.asignarMesa);
  const sentarReserva = useMutation(api.reservas.sentarReserva);
  const crearPedido = useMutation(api.pedidos.crearPedido);

  const [filtroEstado, setFiltroEstado] = useState<string>("todos");

  const [modalAgregarOpen, setModalAgregarOpen] = useState(false);
  const [mesaAsignarReserva, setMesaAsignarReserva] = useState<MesaItem | null>(null);
  const [mesaCrearComanda, setMesaCrearComanda] = useState<MesaItem | null>(null);

  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const listaMesas: MesaItem[] = (mesasConvex || []) as MesaItem[];
  const listaReservas = reservasConvex || [];

  const reservasDisponiblesParaAsignar = listaReservas.filter(
    (r: Record<string, unknown> & { estado: string }) => r.estado === "pendiente" || r.estado === "confirmada"
  );

  async function handleCrearMesa(datos: {
    sucursalId: Id<"sucursales">;
    idNumero: string;
    capacidad: number;
    tipoMesa: string;
  }) {
    if (!sucursal) return;
    setGuardando(true);
    try {
      const mapaTipos: Record<string, "estandar" | "terraza" | "vip" | "barra"> = {
        "Salón Principal": "estandar",
        "Exterior / Terraza": "terraza",
        "V.I.P.": "vip",
        "Bar / Barra": "barra",
        "Privado": "vip",
      };
      await crearMesa({
        sucursalId: sucursal._id,
        idNumero: datos.idNumero,
        capacidad: datos.capacidad,
        tipoMesa: mapaTipos[datos.tipoMesa] || "estandar",
      });
      setModalAgregarOpen(false);
    } catch (e) {
      console.error(e);
      alert("Error al crear la mesa.");
    } finally {
      setGuardando(false);
    }
  }

  async function handleCambiarEstadoMesa(
    mesaId: Id<"mesas">,
    nuevoEstado: "disponible" | "ocupada" | "reservada"
  ) {
    setProcesandoId(mesaId);
    try {
      await cambiarEstadoMesa({ mesaId, nuevoEstado });
    } catch (e) {
      console.error(e);
      alert("Error al cambiar el estado de la mesa.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleAsignarReserva(reservaId: Id<"reservas">) {
    if (!mesaAsignarReserva) return;
    setProcesandoId(mesaAsignarReserva._id);
    try {
      await asignarMesa({ reservaId, mesaId: mesaAsignarReserva._id });
      setMesaAsignarReserva(null);
    } catch (e) {
      console.error(e);
      alert("Error al asignar la reservación.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleSentarReserva(reservaId: Id<"reservas">, mesaId: Id<"mesas">) {
    setProcesandoId(mesaId);
    try {
      await sentarReserva({ reservaId, mesaId });
    } catch (e) {
      console.error(e);
      alert("Error al sentar los comensales.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleLiberarMesa(mesaId: Id<"mesas">) {
    setProcesandoId(mesaId);
    try {
      await cambiarEstadoMesa({ mesaId, nuevoEstado: "disponible" });
    } catch (e) {
      console.error(e);
      alert("Error al liberar la mesa.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleEliminarMesa(mesaId: Id<"mesas">, idNumero: string) {
    if (esStaff) {
      alert("El rol de Staff no puede eliminar mesas.");
      return;
    }
    if (!confirm(`¿Estás seguro de eliminar la mesa "${idNumero}"?`)) return;
    setProcesandoId(mesaId);
    try {
      await eliminarMesa({ mesaId });
    } catch (e) {
      console.error(e);
      alert("Error al eliminar la mesa.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleCrearComanda(datos: {
    sucursalId: Id<"sucursales">;
    mesaId?: Id<"mesas">;
    tipo: "mesa" | "recoger";
    items: Array<{
      menuId: Id<"menu">;
      cantidad: number;
      precioUnitario: number;
      notas?: string;
    }>;
  }) {
    setGuardando(true);
    try {
      await crearPedido({
        sucursalId: datos.sucursalId,
        mesaId: datos.mesaId,
        tipo: datos.tipo,
        items: datos.items,
      });
      if (datos.mesaId) {
        await cambiarEstadoMesa({ mesaId: datos.mesaId, nuevoEstado: "ocupada" });
      }
      setMesaCrearComanda(null);
    } catch (e) {
      console.error(e);
      alert("Error al crear la comanda.");
    } finally {
      setGuardando(false);
    }
  }

  const mesasFiltradas = listaMesas.filter((m) => {
    if (filtroEstado === "disponibles") return m.estado === "disponible";
    if (filtroEstado === "ocupadas") return m.estado === "ocupada";
    if (filtroEstado === "reservadas") return m.estado === "reservada";
    return true;
  });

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
            Volver al Panel de la Sucursal
          </Link>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-[#006847]" />
            Plano y Mesas — {sucursal?.nombre || "Sucursal"}
          </h1>
          <p className="text-xs text-slate-500">
            Administra el estado en tiempo real de las mesas del salón.
          </p>
        </div>

        {!esStaff && (
          <button
            onClick={() => setModalAgregarOpen(true)}
            className="bg-[#006847] hover:bg-[#005137] text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Mesa</span>
          </button>
        )}
      </div>

      {/* Bar de Filtros */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 text-xs font-semibold">
        <span className="text-slate-400 flex items-center gap-1 shrink-0 mr-2">
          <Filter className="w-3.5 h-3.5" /> Estado:
        </span>
        {[
          { id: "todos", label: "Todas las Mesas" },
          { id: "disponibles", label: "Disponibles" },
          { id: "ocupadas", label: "Ocupadas" },
          { id: "reservadas", label: "Reservadas" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFiltroEstado(f.id)}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              filtroEstado === f.id
                ? "bg-[#006847] text-white font-bold shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grid de Mesas */}
      {mesasFiltradas.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-12 text-center space-y-3">
          <LayoutGrid className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-bold text-slate-700">No hay mesas en esta lista</p>
          <p className="text-xs text-slate-500">Prueba cambiando los filtros o agregando nuevas mesas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {mesasFiltradas.map((mesa) => (
            <TarjetaMesa
              key={mesa._id}
              mesa={mesa}
              procesandoId={procesandoId}
              puedeEliminar={!esStaff}
              onCambiarEstado={handleCambiarEstadoMesa}
              onAsignarReserva={(m) => setMesaAsignarReserva(m)}
              onSentarReserva={handleSentarReserva}
              onLiberarMesa={handleLiberarMesa}
              onAbrirComanda={(m) => setMesaCrearComanda(m)}
              onEliminar={handleEliminarMesa}
            />
          ))}
        </div>
      )}

      {modalAgregarOpen && sucursal && (
        <ModalAgregarMesa
          sucursales={[sucursal]}
          guardando={guardando}
          onClose={() => setModalAgregarOpen(false)}
          onSubmit={handleCrearMesa}
        />
      )}

      {mesaAsignarReserva && (
        <ModalAsignarReserva
          mesa={mesaAsignarReserva}
          reservasDisponibles={reservasDisponiblesParaAsignar}
          procesando={Boolean(procesandoId)}
          onClose={() => setMesaAsignarReserva(null)}
          onConfirmar={handleAsignarReserva}
        />
      )}

      {mesaCrearComanda && sucursal && (
        <ModalCrearComanda
          franquiciaId={sucursal.franquiciaId}
          sucursalId={mesaCrearComanda.sucursalId}
          mesaId={mesaCrearComanda._id}
          nombreMesa={mesaCrearComanda.idNumero}
          procesando={guardando}
          onClose={() => setMesaCrearComanda(null)}
          onSubmit={handleCrearComanda}
        />
      )}
    </div>
  );
}
