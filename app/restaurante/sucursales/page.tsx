"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";
import { Store, Plus } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { SucursalCard } from "./_components/SucursalCard";
import { SucursalesEmptyState } from "./_components/SucursalesEmptyState";
import { SucursalModalForm } from "./_components/SucursalModalForm";
import { SucursalFormState, initialFormState } from "./_components/types";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SucursalesRestaurantePage() {
  const { user } = useUser();
  const router = useRouter();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const franquicia = usuarioConvex?.personal?.franquicia;
  const sucursalAsignadaId = usuarioConvex?.personal?.sucursalId;
  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esStaff = rol === "staff";
  const crearSucursal = useMutation(api.sucursales.crearSucursal);
  const actualizarSucursal = useMutation(api.sucursales.actualizarSucursal);
  const eliminarSucursal = useMutation(api.sucursales.eliminarSucursal);
  const toggleEstadoSucursal = useMutation(api.admin.toggleEstadoSucursal);

  const [modalOpen, setModalOpen] = useState(false);
  const [sucursalEditarId, setSucursalEditarId] = useState<Id<"sucursales"> | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState<SucursalFormState>(initialFormState);

  interface SucursalItem {
    _id: Id<"sucursales">;
    nombre?: string;
    descripcion?: string;
    direccion?: string;
    ciudad?: string;
    estado?: string;
    pais?: string;
    postal?: string;
    telefono?: string;
    horarios?: string;
    capacidad?: number;
    maxPersonasPorReserva?: number;
    tipoDeComida?: string;
    activo?: boolean;
    zona?: string;
    precios?: string;
    ubicacion?: {
      lat: number;
      lng: number;
    };
    fotos?: string[];
    horariosReserva?: string[];
    franquiciaId?: Id<"franquicias">;
  }

  const misSucursales = (datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || []) as SucursalItem[];
  const targetSucursalId = sucursalAsignadaId || misSucursales[0]?._id;

  // Redirección si es Staff o Encargado a su sucursal asignada
  useEffect(() => {
    if (rol && rol !== "dueno_franquicia" && targetSucursalId) {
      router.replace(`/restaurante/sucursales/${targetSucursalId}`);
    }
  }, [rol, targetSucursalId, router]);

  function handleAbrirNuevo() {
    setSucursalEditarId(null);
    setFormData(initialFormState);
    setErrorMsg(null);
    setModalOpen(true);
  }

  function handleAbrirEdicion(sucursal: SucursalItem) {
    setSucursalEditarId(sucursal._id);
    setFormData({
      _id: sucursal._id,
      nombre: sucursal.nombre || "",
      descripcion: sucursal.descripcion || "",
      direccion: sucursal.direccion || "",
      ciudad: sucursal.ciudad || "",
      estado: sucursal.estado || "",
      postal: sucursal.postal || "",
      pais: sucursal.pais || "México",
      telefono: sucursal.telefono || "",
      horarios: sucursal.horarios || "13:00 - 23:00",
      capacidad: sucursal.capacidad || 50,
      maxPersonasPorReserva: sucursal.maxPersonasPorReserva || 8,
      tipoDeComida: sucursal.tipoDeComida || "Mexicana",
      activo: sucursal.activo ?? true,
      zona: sucursal.zona || "",
      precios: sucursal.precios || "$$",
      fotos: sucursal.fotos || [],
      lat: sucursal.ubicacion?.lat,
      lng: sucursal.ubicacion?.lng,
      horariosReserva: sucursal.horariosReserva || ["13:00 p.m.", "14:30 p.m.", "19:00 p.m.", "20:30 p.m."],
    });
    setErrorMsg(null);
    setModalOpen(true);
  }

  async function handleToggleSucursal(sucursalId: Id<"sucursales">, estadoActual: boolean) {
    if (esStaff) {
      alert("El rol de Staff no puede cambiar el estado de la sucursal.");
      return;
    }
    setProcesandoId(sucursalId);
    try {
      // Usa toggleEstadoSucursal que solo cambia el campo activo
      // (no sobreescribe nombre, dirección, etc. con valores vacíos)
      await toggleEstadoSucursal({ sucursalId, activo: !estadoActual });
    } catch (e) {
      console.error(e);
      alert("Error al actualizar el estado de la sucursal.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleEliminarSucursal(sucursalId: Id<"sucursales">, nombre: string) {
    if (esStaff) {
      alert("El rol de Staff no puede eliminar sucursales.");
      return;
    }
    if (!confirm(`¿Estás seguro de eliminar la sucursal "${nombre}"?`)) return;

    setProcesandoId(sucursalId);
    try {
      await eliminarSucursal({ sucursalId });
    } catch (e) {
      console.error(e);
      alert("Error al eliminar la sucursal.");
    } finally {
      setProcesandoId(null);
    }
  }

  async function handleGuardarSucursal(e: React.FormEvent) {
    e.preventDefault();
    if (!franquicia) return;
    setGuardando(true);
    setErrorMsg(null);
    try {
      if (sucursalEditarId) {
        await actualizarSucursal({
          sucursalId: sucursalEditarId,
          nombre: formData.nombre,
          descripcion: formData.descripcion,
          direccion: formData.direccion,
          ciudad: formData.ciudad,
          estado: formData.estado,
          pais: formData.pais,
          postal: formData.postal,
          telefono: formData.telefono,
          capacidad: formData.capacidad,
          maxPersonasPorReserva: formData.maxPersonasPorReserva,
          tipoDeComida: formData.tipoDeComida,
          horarios: formData.horarios,
          lat: formData.lat || 24.0277,
          lng: formData.lng || -104.6532,
          horariosReserva: formData.horariosReserva,
          activo: formData.activo,
        });
      } else {
        await crearSucursal({
          franquiciaId: franquicia._id,
          nombre: formData.nombre,
          descripcion: formData.descripcion,
          direccion: formData.direccion,
          ciudad: formData.ciudad,
          estado: formData.estado,
          pais: formData.pais,
          postal: formData.postal,
          telefono: formData.telefono,
          capacidad: formData.capacidad,
          maxPersonasPorReserva: formData.maxPersonasPorReserva,
          tipoDeComida: formData.tipoDeComida,
          horarios: formData.horarios,
          lat: formData.lat || 24.0277,
          lng: formData.lng || -104.6532,
          horariosReserva: formData.horariosReserva,
          activo: formData.activo,
        });
      }
      setModalOpen(false);
    } catch (e: unknown) {
      console.error(e);
      const msg = e instanceof Error ? e.message : "Error al guardar los datos de la sucursal.";
      setErrorMsg(msg);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#004d34] text-white p-6 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <Store className="w-4 h-4" />
            <span>Red de Locales y Coordenadas</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Sucursales — {franquicia?.nombre || "Mi Franquicia"}
          </h1>
          <p className="text-xs text-emerald-200">
            Administra las ubicaciones físicas, capacidades y menús asignados.
          </p>
        </div>

        {!esStaff && (
          <button
            onClick={handleAbrirNuevo}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Sucursal</span>
          </button>
        )}
      </div>

      {/* Grid de Sucursales */}
      {misSucursales.length === 0 ? (
        <SucursalesEmptyState onAbrirNuevo={handleAbrirNuevo} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {misSucursales.map((sucursal) => (
            <SucursalCard
              key={sucursal._id}
              sucursal={sucursal as unknown as Parameters<typeof SucursalCard>[0]["sucursal"]}
              procesandoId={procesandoId}
              onAbrirEdicion={handleAbrirEdicion}
              onToggleSucursal={handleToggleSucursal}
              onEliminarSucursal={handleEliminarSucursal}
            />
          ))}
        </div>
      )}

      {/* Modal Crear/Editar */}
      {modalOpen && (
        <SucursalModalForm
          formData={formData}
          setFormData={setFormData}
          errorMsg={errorMsg}
          guardando={guardando}
          onClose={() => setModalOpen(false)}
          onSubmit={handleGuardarSucursal}
        />
      )}
    </div>
  );
}
