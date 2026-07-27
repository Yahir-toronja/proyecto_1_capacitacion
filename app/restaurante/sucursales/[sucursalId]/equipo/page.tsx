"use client";

import { use } from "react";
import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, UserPlus, ArrowLeft } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { TablaStaff, MiembroStaff } from "@/components/restaurante/equipo/TablaStaff";
import { ModalAgregarStaff } from "@/components/restaurante/equipo/ModalAgregarStaff";
import { ModalEditarStaff } from "@/components/restaurante/equipo/ModalEditarStaff";

export default function SucursalEquipoPage({
  params,
}: {
  params: Promise<{ sucursalId: string }>;
}) {
  const { sucursalId } = use(params);
  const { user } = useUser();
  const router = useRouter();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const idConvex = sucursalId as Id<"sucursales">;
  const sucursal = datosRed?.sucursales.find((s) => s._id === idConvex);

  const franquicia = usuarioConvex?.personal?.franquicia;
  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esDueño = rol === "dueno_franquicia";

  React.useEffect(() => {
    if (rol === "staff") {
      router.replace(`/restaurante/sucursales/${sucursalId}`);
    }
  }, [rol, sucursalId, router]);

  const personalConvex = useQuery(
    api.personal.listarPersonalPorFranquicia,
    franquicia?._id ? { franquiciaId: franquicia._id } : "skip"
  );

  const agregarPersonal = useMutation(api.personal.agregarMiembroPersonal);
  const actualizarPersonal = useMutation(api.personal.actualizarPersonal);
  const removerPersonal = useMutation(api.personal.removerMiembroPersonal);

  const [modalOpen, setModalOpen] = useState(false);
  const [staffEditar, setStaffEditar] = useState<MiembroStaff | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const listaPersonal: MiembroStaff[] = (personalConvex || []) as MiembroStaff[];
  const personalSucursal = listaPersonal.filter((p) => p.sucursalId === idConvex);
  const misSucursales = datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  async function handleAgregarStaff(datos: {
    nombre: string;
    email: string;
    telefono: string;
    sucursalId?: Id<"sucursales">;
    rol: "dueno_franquicia" | "encargado" | "staff";
  }) {
    if (!franquicia?._id) return;
    setGuardando(true);
    try {
      await agregarPersonal({
        franquiciaId: franquicia._id,
        sucursalId: datos.sucursalId || idConvex,
        nombre: datos.nombre,
        email: datos.email,
        telefono: datos.telefono,
        rol: datos.rol,
      });
      setModalOpen(false);
    } catch (e) {
      console.error(e);
      alert("Error al agregar al colaborador.");
    } finally {
      setGuardando(false);
    }
  }

  async function handleEditarStaff(datos: {
    personalId: Id<"personal">;
    sucursalId?: Id<"sucursales">;
    rol: "dueno_franquicia" | "encargado" | "staff";
  }) {
    setGuardando(true);
    try {
      await actualizarPersonal({
        personalId: datos.personalId,
        sucursalId: datos.sucursalId,
        rol: datos.rol,
      });
      setStaffEditar(null);
    } catch (e) {
      console.error(e);
      alert("Error al actualizar la asignación del colaborador.");
    } finally {
      setGuardando(false);
    }
  }

  async function handleRemover(personalId: Id<"personal">, nombre: string) {
    if (!esDueño) {
      alert("Solo el dueño de la franquicia puede desvincular personal.");
      return;
    }
    if (!confirm(`¿Estás seguro de desvincular a "${nombre}"?`)) return;
    setProcesandoId(personalId);
    try {
      await removerPersonal({ personalId });
    } catch (e) {
      console.error(e);
      alert("Error al desvincular colaborador.");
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
            <Users className="w-6 h-6 text-[#006847]" />
            Equipo y Staff — {sucursal?.nombre || "Sucursal"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Colaboradores, encargados y personal asignado a esta sucursal.
          </p>
        </div>

        {esDueño && (
          <button
            onClick={() => setModalOpen(true)}
            className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Agregar Personal</span>
          </button>
        )}
      </div>

      {/* Tabla Staff */}
      <TablaStaff
        miembros={personalSucursal}
        procesandoId={procesandoId}
        onEditar={(m) => setStaffEditar(m)}
        onRemover={handleRemover}
      />

      {/* Modal Agregar Staff */}
      {modalOpen && sucursal && (
        <ModalAgregarStaff
          sucursales={misSucursales.length > 0 ? misSucursales : [sucursal as unknown as { _id: Id<"sucursales">; nombre: string; ciudad: string }]}
          sucursalInicialId={idConvex}
          bloquearSucursal={true}
          guardando={guardando}
          onClose={() => setModalOpen(false)}
          onSubmit={handleAgregarStaff}
        />
      )}

      {/* Modal Editar Staff */}
      {staffEditar && (
        <ModalEditarStaff
          miembro={staffEditar}
          sucursales={misSucursales}
          bloquearSucursal={true}
          guardando={guardando}
          onClose={() => setStaffEditar(null)}
          onSubmit={handleEditarStaff}
        />
      )}
    </div>
  );
}
