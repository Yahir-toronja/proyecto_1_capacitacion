"use client";

import { use } from "react";
import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { BookOpen, Plus, Utensils, Edit3, Trash2, Tag, ArrowLeft, Store, Building2, Filter } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { ModalAgregarPlatillo, PlatilloEditarItem } from "@/components/restaurante/menu/ModalAgregarPlatillo";

export default function SucursalMenuPage({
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
  const platillosConvex = useQuery(api.menu.listarPorSucursal, { sucursalId: idConvex });

  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esStaff = rol === "staff";

  const crearPlatillo = useMutation(api.menu.crearPlatillo);
  const editarPlatillo = useMutation(api.menu.editarPlatillo);
  const establecerPrecioSucursal = useMutation(api.menu.establecerPrecioSucursal);
  const toggleActivoPlatillo = useMutation(api.menu.toggleActivoPlatillo);
  const eliminarPlatillo = useMutation(api.menu.eliminarPlatillo);

  interface SucursalMenuItemRaw {
    _id: Id<"menu">;
    nombre: string;
    precio: number;
    activo?: boolean;
    sucursalId?: Id<"sucursales">;
    categoria?: string;
    descripcion?: string;
    urlImagen?: string;
    ingredientes?: string | string[];
    precioSucursal: number;
    tienePrecioPersonalizado?: boolean;
  }

  const [modalOpen, setModalOpen] = useState(false);
  const [platilloEditar, setPlatilloEditar] = useState<SucursalMenuItemRaw | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");

  const listaPlatillos = (platillosConvex || []) as SucursalMenuItemRaw[];
  const platillosFiltrados = listaPlatillos.filter((p) => {
    if (filtroEstado === "disponibles") return p.activo;
    if (filtroEstado === "agotados") return !p.activo;
    if (filtroEstado === "franquicia") return !p.sucursalId;
    if (filtroEstado === "exclusivos") return Boolean(p.sucursalId);
    return true;
  });

  async function handleGuardarPlatillo(datos: {
    nombre: string;
    precio: number;
    descripcion?: string;
    urlImagen?: string;
    ingredientes?: string;
    sucursalId?: Id<"sucursales">;
    platilloId?: Id<"menu">;
    activo?: boolean;
  }) {
    if (!sucursal) return;
    setGuardando(true);
    try {
      if (datos.platilloId) {
        await establecerPrecioSucursal({
          menuId: datos.platilloId,
          sucursalId: sucursal._id,
          precioPersonalizado: datos.precio,
        });

        if (platilloEditar && platilloEditar.sucursalId === sucursal._id) {
          await editarPlatillo({
            menuId: datos.platilloId,
            nombre: datos.nombre,
            precio: datos.precio,
            descripcion: datos.descripcion,
            urlImagen: datos.urlImagen,
            ingredientes: datos.ingredientes,
          });
        }
      } else {
        await crearPlatillo({
          franquiciaId: sucursal.franquiciaId,
          sucursalId: sucursal._id,
          nombre: datos.nombre,
          precio: datos.precio,
          descripcion: datos.descripcion,
          urlImagen: datos.urlImagen,
          ingredientes: datos.ingredientes,
        });
      }
      setModalOpen(false);
      setPlatilloEditar(null);
    } catch (e) {
      console.error(e);
      alert("Error al guardar el platillo.");
    } finally {
      setGuardando(false);
    }
  }

  async function handleToggleEstado(platilloId: Id<"menu">, actualActivo: boolean) {
    try {
      await toggleActivoPlatillo({ menuId: platilloId, activo: !actualActivo });
    } catch (e) {
      console.error(e);
      alert("Error al actualizar la disponibilidad.");
    }
  }

  async function handleEliminar(platilloId: Id<"menu">, nombre: string) {
    if (esStaff) {
      alert("El rol de Staff no tiene permisos para eliminar platillos.");
      return;
    }
    if (!confirm(`¿Estás seguro de eliminar "${nombre}"?`)) return;
    try {
      await eliminarPlatillo({ menuId: platilloId });
    } catch (e) {
      console.error(e);
      alert("Error al eliminar el platillo.");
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
            Volver al Panel de la Sucursal
          </Link>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#006847]" />
            Menú Digital — {sucursal?.nombre || "Sucursal"}
          </h1>
          <p className="text-xs text-slate-500">
            Ajusta los precios específicos de esta unidad o crea platillos exclusivos.
          </p>
        </div>

        {!esStaff && (
          <button
            onClick={() => {
              setPlatilloEditar(null);
              setModalOpen(true);
            }}
            className="bg-[#006847] hover:bg-[#005137] text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Platillo a esta Sucursal</span>
          </button>
        )}
      </div>

      {/* Bar de Filtros */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 text-xs font-semibold">
        <span className="text-slate-400 flex items-center gap-1 shrink-0 mr-2">
          <Filter className="w-3.5 h-3.5" /> Filtrar por:
        </span>
        {[
          { id: "todos", label: "Todos los Platillos" },
          { id: "disponibles", label: "Disponibles en Carta" },
          { id: "agotados", label: "Agotados / Pausados" },
          { id: "franquicia", label: "Menú Base de la Franquicia" },
          { id: "exclusivos", label: "Exclusivos de esta Sucursal" },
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

      {/* Grid de Platillos */}
      {platillosFiltrados.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-12 text-center space-y-3">
          <Utensils className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-bold text-slate-700">No hay platillos en esta lista</p>
          <p className="text-xs text-slate-500">
            Prueba ajustando los filtros o agregando nuevos ítems al menú.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {platillosFiltrados.map((item) => (
            <div
              key={item._id}
              className={`bg-white border rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                !item.activo ? "opacity-60 border-slate-300 bg-slate-50" : "border-slate-200"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#006847] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                      {item.categoria || "General"}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base">{item.nombre}</h3>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-emerald-800 text-base block">
                      ${(item.precioSucursal as number).toFixed(2)}
                    </span>
                    {Boolean(item.tienePrecioPersonalizado) && (
                      <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 font-bold block">
                        Precio Sucursal
                      </span>
                    )}
                  </div>
                </div>

                {item.descripcion && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {String(item.descripcion)}
                  </p>
                )}

                {item.ingredientes && (
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{Array.isArray(item.ingredientes) ? item.ingredientes.join(", ") : String(item.ingredientes)}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 text-[11px] flex items-center justify-between text-slate-500">
                  <span className="flex items-center gap-1">
                    {item.sucursalId ? (
                      <>
                        <Store className="w-3.5 h-3.5 text-amber-600" />
                        <span>Exclusivo de esta Sucursal</span>
                      </>
                    ) : (
                      <>
                        <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Menú Base de la Cadena</span>
                      </>
                    )}
                  </span>

                  <span
                    className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                      item.activo ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {item.activo ? "Disponible" : "Agotado"}
                  </span>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 mt-4">
                <button
                  onClick={() => handleToggleEstado(item._id, Boolean(item.activo))}
                  className={`text-xs font-extrabold px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                    item.activo
                      ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {item.activo ? "Marcar Agotado" : "Activar"}
                </button>

                {!esStaff && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setPlatilloEditar(item);
                        setModalOpen(true);
                      }}
                      className="p-2 text-slate-600 hover:text-[#006847] hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer"
                      title="Editar precio/datos de la sucursal"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleEliminar(item._id, item.nombre)}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      title="Eliminar platillo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && sucursal && (
        <ModalAgregarPlatillo
          franquiciaId={sucursal.franquiciaId}
          platilloEditar={platilloEditar as PlatilloEditarItem | null}
          sucursales={[sucursal]}
          guardando={guardando}
          onClose={() => {
            setModalOpen(false);
            setPlatilloEditar(null);
          }}
          onSubmit={handleGuardarPlatillo}
        />
      )}
    </div>
  );
}
