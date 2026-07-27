"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Users, Store, UserPlus, Filter, ShieldCheck, UserCheck, Utensils } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { TablaStaff, MiembroStaff } from "@/components/restaurante/equipo/TablaStaff";
import { ModalAgregarStaff } from "@/components/restaurante/equipo/ModalAgregarStaff";
import { ModalEditarStaff } from "@/components/restaurante/equipo/ModalEditarStaff";

export default function EquipoRestaurantePage() {
  const { user } = useUser();
  const router = useRouter();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const franquicia = usuarioConvex?.personal?.franquicia;
  const sucursalAsignada = usuarioConvex?.personal?.sucursal;
  const sucursalAsignadaId = usuarioConvex?.personal?.sucursalId;
  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";

  // Redirección si es Staff a la vista de equipo de su sucursal
  useEffect(() => {
    if (rol === "staff" && sucursalAsignadaId) {
      router.replace(`/restaurante/sucursales/${sucursalAsignadaId}/equipo`);
    }
  }, [rol, sucursalAsignadaId, router]);

  const personalConvex = useQuery(
    api.personal.listarPersonalPorFranquicia,
    franquicia?._id ? { franquiciaId: franquicia._id } : "skip"
  );

  const agregarPersonal = useMutation(api.personal.agregarMiembroPersonal);
  const actualizarPersonal = useMutation(api.personal.actualizarPersonal);
  const removerPersonal = useMutation(api.personal.removerMiembroPersonal);

  const [sucursalFiltro, setSucursalFiltro] = useState<string>("todas");
  const [rolFiltro, setRolFiltro] = useState<string>("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [staffEditar, setStaffEditar] = useState<MiembroStaff | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const misSucursales =
    datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  const listaPersonal: MiembroStaff[] = (personalConvex || []) as MiembroStaff[];

  // Conteo por nivel administrativo y operativo
  const conteoDueno = listaPersonal.filter((p) => p.rol === "dueno_franquicia").length;
  const conteoEncargados = listaPersonal.filter((p) => p.rol === "encargado").length;
  const conteoStaff = listaPersonal.filter((p) => p.rol === "staff").length;

  // Filtrado por sucursal y rol seleccionado
  const personalFiltrado = listaPersonal.filter((p: MiembroStaff) => {
    if (rol !== "dueno_franquicia" && sucursalAsignadaId) {
      if (p.sucursalId !== sucursalAsignadaId) return false;
    } else if (sucursalFiltro !== "todas") {
      if (p.sucursalId !== sucursalFiltro) return false;
    }

    if (rolFiltro === "administrativos") {
      return p.rol === "dueno_franquicia" || p.rol === "encargado";
    }
    if (rolFiltro === "operativo") {
      return p.rol === "staff";
    }
    if (rolFiltro !== "todos") {
      return p.rol === rolFiltro;
    }

    return true;
  });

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
        sucursalId: datos.sucursalId,
        nombre: datos.nombre,
        email: datos.email,
        telefono: datos.telefono,
        rol: datos.rol,
      });
      setModalOpen(false);
    } catch (e) {
      console.error(e);
      alert("Ocurrió un error al agregar al colaborador.");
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
    if (!confirm(`¿Estás seguro de desvincular a "${nombre}" del personal del restaurante?`)) return;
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#006847]" />
            Equipo y Staff General — {franquicia?.nombre || "Mi Franquicia"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestión centralizada de colaboradores, encargados de local y administradores corporativos.
          </p>
        </div>

        {rol === "dueno_franquicia" && (
          <button
            onClick={() => setModalOpen(true)}
            className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Agregar Colaborador</span>
          </button>
        )}
      </div>

      {/* KPI Cards por Nivel Jerárquico */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setRolFiltro("administrativos")}
          className={`cursor-pointer bg-white border p-4 rounded-2xl shadow-sm transition-all flex items-center justify-between ${
            rolFiltro === "administrativos" ? "border-[#006847] ring-2 ring-[#006847]/10" : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nivel Administrativo</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{conteoDueno + conteoEncargados}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {conteoDueno} Corporativos • {conteoEncargados} Encargados
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#006847] flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => setRolFiltro("staff")}
          className={`cursor-pointer bg-white border p-4 rounded-2xl shadow-sm transition-all flex items-center justify-between ${
            rolFiltro === "staff" ? "border-[#006847] ring-2 ring-[#006847]/10" : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Staff / Operativo</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{conteoStaff}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Meseros, cocina y recepción</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#006847] flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => {
            setRolFiltro("todos");
            setSucursalFiltro("todas");
          }}
          className={`cursor-pointer bg-white border p-4 rounded-2xl shadow-sm transition-all flex items-center justify-between ${
            rolFiltro === "todos" && sucursalFiltro === "todas" ? "border-[#006847] ring-2 ring-[#006847]/10" : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Plantilla</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{listaPersonal.length}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">En {misSucursales.length} sucursales activas</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Utensils className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Selectores de Filtro */}
      {rol === "dueno_franquicia" && (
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
              <option value="todas">Todas las Sucursales ({misSucursales.length})</option>
              {misSucursales.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.nombre} ({s.ciudad})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-400 font-bold mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Rol:
            </span>
            {[
              { id: "todos", label: "Todos" },
              { id: "administrativos", label: "Solo Admins & Encargados" },
              { id: "staff", label: "Solo Staff" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setRolFiltro(f.id)}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  rolFiltro === f.id
                    ? "bg-slate-900 text-white font-bold"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tabla de Staff con ubicación y rol visible */}
      <TablaStaff
        miembros={personalFiltrado}
        procesandoId={procesandoId}
        onEditar={(m) => setStaffEditar(m)}
        onRemover={handleRemover}
      />

      {/* Modal para agregar colaborador */}
      {modalOpen && (
        <ModalAgregarStaff
          sucursales={misSucursales}
          guardando={guardando}
          onClose={() => setModalOpen(false)}
          onSubmit={handleAgregarStaff}
        />
      )}

      {/* Modal para editar colaborador */}
      {staffEditar && (
        <ModalEditarStaff
          miembro={staffEditar}
          sucursales={misSucursales}
          guardando={guardando}
          onClose={() => setStaffEditar(null)}
          onSubmit={handleEditarStaff}
        />
      )}
    </div>
  );
}
