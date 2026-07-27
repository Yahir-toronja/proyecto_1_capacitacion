"use client";

import { use } from "react";
import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Utensils, Plus, Filter, ArrowLeft } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { TarjetaPedido, PedidoItem } from "@/components/restaurante/pedidos/TarjetaPedido";
import { ModalCrearComanda } from "@/components/restaurante/mesas/ModalCrearComanda";

export default function SucursalPedidosPage({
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
  const pedidosConvex = useQuery(api.pedidos.listarPorSucursal, { sucursalId: idConvex });

  const cambiarEstadoPedido = useMutation(api.pedidos.cambiarEstadoPedido);
  const crearPedido = useMutation(api.pedidos.crearPedido);

  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esStaff = rol === "staff";

  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<string>("activos");
  const [modalCrearOpen, setModalCrearOpen] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function handleAvanzarEstado(
    pedidoId: string,
    siguienteEstado: "recibido" | "en_preparacion" | "listo" | "entregado" | "cancelado"
  ) {
    setProcesandoId(pedidoId);
    try {
      await cambiarEstadoPedido({
        pedidoId: pedidoId as Id<"pedidos">,
        nuevoEstado: siguienteEstado,
      });
    } catch (e) {
      console.error(e);
      alert("Error al actualizar el estado.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleCancelarPedido(pedidoId: string) {
    if (!confirm("¿Estás seguro de cancelar esta comanda?")) return;
    setProcesandoId(pedidoId);
    try {
      await cambiarEstadoPedido({
        pedidoId: pedidoId as Id<"pedidos">,
        nuevoEstado: "cancelado",
      });
    } catch (e) {
      console.error(e);
      alert("Error al cancelar.");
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
      setModalCrearOpen(false);
    } catch (e) {
      console.error(e);
      alert("Error al crear comanda.");
    } finally {
      setGuardando(false);
    }
  }

  const listaPedidos: PedidoItem[] = (pedidosConvex || []) as unknown as PedidoItem[];
  const pedidosFiltrados = listaPedidos.filter((p) => {
    if (filtroEstado === "activos")
      return p.estado === "recibido" || p.estado === "en_preparacion" || p.estado === "listo";
    if (filtroEstado === "recibidos") return p.estado === "recibido";
    if (filtroEstado === "preparacion") return p.estado === "en_preparacion";
    if (filtroEstado === "listos") return p.estado === "listo";
    if (filtroEstado === "entregados") return p.estado === "entregado";
    if (filtroEstado === "cancelados") return p.estado === "cancelado";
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
            <Utensils className="w-6 h-6 text-[#006847]" />
            Comandas de Cocina — {sucursal?.nombre || "Sucursal"}
          </h1>
          <p className="text-xs text-slate-500">
            Monitor de cocina y seguimiento de pedidos en vivo.
          </p>
        </div>

        <button
          onClick={() => setModalCrearOpen(true)}
          className="bg-[#006847] hover:bg-[#005137] text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Comanda</span>
        </button>
      </div>

      {/* Bar de Filtros */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 text-xs font-semibold">
        <span className="text-slate-400 flex items-center gap-1 shrink-0 mr-2">
          <Filter className="w-3.5 h-3.5" /> Estado:
        </span>
        {[
          { id: "activos", label: "Activos en Cocina" },
          { id: "recibidos", label: "Recibidos" },
          { id: "preparacion", label: "En Preparación" },
          { id: "listos", label: "Listos" },
          { id: "entregados", label: "Entregados" },
          { id: "cancelados", label: "Cancelados" },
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

      {/* Grid de Pedidos */}
      {pedidosFiltrados.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-12 text-center space-y-3">
          <Utensils className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-bold text-slate-700">No hay comandas registradas en este filtro</p>
          <p className="text-xs text-slate-500">Prueba cambiando los filtros de estado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pedidosFiltrados.map((pedido) => (
            <TarjetaPedido
              key={pedido._id}
              pedido={pedido}
              procesandoId={procesandoId}
              puedeCancelar={!esStaff}
              onAvanzarEstado={handleAvanzarEstado}
              onCancelarPedido={handleCancelarPedido}
            />
          ))}
        </div>
      )}

      {modalCrearOpen && sucursal && (
        <ModalCrearComanda
          franquiciaId={sucursal.franquiciaId}
          sucursalId={sucursal._id}
          procesando={guardando}
          onClose={() => setModalCrearOpen(false)}
          onSubmit={handleCrearComanda}
        />
      )}
    </div>
  );
}
