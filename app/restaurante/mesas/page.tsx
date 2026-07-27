"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";
import { LayoutGrid, Plus, Filter, Store } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { TarjetaMesa, MesaItem } from "@/components/restaurante/mesas/TarjetaMesa";
import { ModalAgregarMesa } from "@/components/restaurante/mesas/ModalAgregarMesa";
import { ModalAsignarReserva } from "@/components/restaurante/mesas/ModalAsignarReserva";
import { ModalCrearComanda } from "@/components/restaurante/mesas/ModalCrearComanda";

export default function MesasRestaurantePage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const franquicia = usuarioConvex?.personal?.franquicia;
  const sucursalAsignadaId = usuarioConvex?.personal?.sucursalId;

  const misSucursales =
    datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  const [sucursalFiltro, setSucursalFiltro] = useState<string>("todas");
  const sucursalUsarId = sucursalAsignadaId || (sucursalFiltro !== "todas" ? (sucursalFiltro as Id<"sucursales">) : misSucursales[0]?._id);

  const mesasConvex = useQuery(
    api.mesas.listarPorSucursal,
    sucursalUsarId ? { sucursalId: sucursalUsarId } : "skip"
  );

  const reservasConvex = useQuery(
    api.reservas.listarPorFranquicia,
    franquicia?._id ? { franquiciaId: franquicia._id } : "skip"
  );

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
    (r) => r.estado === "pendiente" || r.estado === "confirmada"
  );

  async function handleCrearMesa(datos: {
    sucursalId: Id<"sucursales">;
    idNumero: string;
    capacidad: number;
    tipoMesa: string;
  }) {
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
        sucursalId: datos.sucursalId,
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
      alert("Error al asignar la reservación a la mesa.");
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#004d34] text-white p-6 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <LayoutGrid className="w-4 h-4" />
            <span>Gestión de Aforo y Salón</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Mesas y Distribución POS</h1>
          <p className="text-xs text-emerald-200">
            Monitorea el estado en tiempo real de las mesas de {franquicia?.nombre || "tus sucursales"}.
          </p>
        </div>

        <button
          onClick={() => setModalAgregarOpen(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Mesa al Salón</span>
        </button>
      </div>

      {/* Selectores de Sucursal y Filtro */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-slate-500 font-bold flex items-center gap-1">
            <Store className="w-4 h-4 text-[#006847]" /> Sucursal:
          </span>
          <select
            value={sucursalFiltro}
            onChange={(e) => setSucursalFiltro(e.target.value)}
            className="bg-slate-100 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#006847]"
          >
            {misSucursales.map((s) => (
              <option key={s._id} value={s._id}>
                {s.nombre} ({s.ciudad})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Estado:
          </span>
          {[
            { id: "todos", label: "Todas" },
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
      </div>

      {/* Grid de Mesas */}
      {mesasFiltradas.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-12 text-center space-y-3">
          <LayoutGrid className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-bold text-slate-700">No hay mesas registradas en esta vista</p>
          <p className="text-xs text-slate-500">Agrega mesas o cambia el filtro de sucursal.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {mesasFiltradas.map((mesa) => (
            <TarjetaMesa
              key={mesa._id}
              mesa={mesa}
              procesandoId={procesandoId}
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

      {modalAgregarOpen && (
        <ModalAgregarMesa
          sucursales={misSucursales}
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

      {mesaCrearComanda && franquicia?._id && (
        <ModalCrearComanda
          franquiciaId={franquicia._id}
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
