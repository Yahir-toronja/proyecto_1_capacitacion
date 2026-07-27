"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";
import { BookOpen, Plus, Utensils, Edit3, Trash2, Tag, Store, Building2, Filter } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { ModalAgregarPlatillo, PlatilloEditarItem } from "@/components/restaurante/menu/ModalAgregarPlatillo";

export default function MenuRestaurantePage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const franquicia = usuarioConvex?.personal?.franquicia;
  const misSucursales =
    datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  const sucursalMap = new Map(misSucursales.map((s) => [s._id, s.nombre]));

  const platillos = useQuery(
    api.menu.listarPorFranquicia,
    franquicia?._id ? { franquiciaId: franquicia._id } : "skip"
  );

  const crearPlatillo = useMutation(api.menu.crearPlatillo);
  const editarPlatillo = useMutation(api.menu.editarPlatillo);
  const toggleActivoPlatillo = useMutation(api.menu.toggleActivoPlatillo);
  const eliminarPlatillo = useMutation(api.menu.eliminarPlatillo);

  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const puedeEditar = rol === "dueno_franquicia" || rol === "encargado";
  const puedeEliminar = rol === "dueno_franquicia";

  const [modalOpen, setModalOpen] = useState(false);
  const [platilloEditar, setPlatilloEditar] = useState<PlatilloEditarItem | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");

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
    if (!franquicia?._id) return;
    setGuardando(true);
    try {
      if (datos.platilloId) {
        await editarPlatillo({
          menuId: datos.platilloId,
          nombre: datos.nombre,
          precio: datos.precio,
          descripcion: datos.descripcion,
          urlImagen: datos.urlImagen,
          ingredientes: datos.ingredientes,
        });
        if (datos.activo !== undefined) {
          await toggleActivoPlatillo({
            menuId: datos.platilloId,
            activo: datos.activo,
          });
        }
      } else {
        await crearPlatillo({
          franquiciaId: franquicia._id,
          sucursalId: datos.sucursalId,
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
      alert("Error al actualizar la disponibilidad del platillo.");
    }
  }

  async function handleEliminar(platilloId: Id<"menu">, nombre: string) {
    if (!confirm(`¿Estás seguro de eliminar el platillo "${nombre}"?`)) return;
    try {
      await eliminarPlatillo({ menuId: platilloId });
    } catch (e) {
      console.error(e);
      alert("Error al eliminar el platillo.");
    }
  }

  const listaPlatillos = platillos || [];
  const platillosFiltrados = listaPlatillos.filter((p) => {
    if (filtroEstado === "disponibles") return p.activo;
    if (filtroEstado === "agotados") return !p.activo;
    if (filtroEstado === "globales") return !p.sucursalId;
    if (filtroEstado === "especificos") return Boolean(p.sucursalId);
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#004d34] text-white p-6 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>Gestión Central de Carta y Menú</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Menú Digital General</h1>
          <p className="text-xs text-emerald-200">
            Administra los platillos oficiales de {franquicia?.nombre || "tu cadena de restaurantes"}.
          </p>
        </div>

        {puedeEditar && (
          <button
            onClick={() => {
              setPlatilloEditar(null);
              setModalOpen(true);
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Nuevo Platillo</span>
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
          { id: "globales", label: "Globales (Toda la Franquicia)" },
          { id: "especificos", label: "Exclusivos por Sucursal" },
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
          <p className="font-bold text-slate-700">No se encontraron platillos</p>
          <p className="text-xs text-slate-500">
            Aún no has registrado ofertas gastronómicas bajo esta categoría.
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
                  <span className="font-black text-emerald-800 text-base">
                    ${item.precio.toFixed(2)}
                  </span>
                </div>

                {item.descripcion && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {item.descripcion}
                  </p>
                )}

                {item.ingredientes && (
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{item.ingredientes}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 text-[11px] flex items-center justify-between text-slate-500">
                  <span className="flex items-center gap-1">
                    {item.sucursalId ? (
                      <>
                        <Store className="w-3.5 h-3.5 text-amber-600" />
                        <span>Sucursal: {sucursalMap.get(item.sucursalId) || "Exclusivo"}</span>
                      </>
                    ) : (
                      <>
                        <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Global (Todas las sucursales)</span>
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
              {puedeEditar && (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 mt-4">
                  <button
                    onClick={() => handleToggleEstado(item._id, Boolean(item.activo))}
                    className={`text-xs font-extrabold px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      item.activo
                        ? "bg-slate-100 text-[#006847] hover:bg-slate-200"
                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                  >
                    {item.activo ? "Marcar Agotado" : "Activar"}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setPlatilloEditar(item);
                        setModalOpen(true);
                      }}
                      className="p-2 text-slate-600 hover:text-[#006847] hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer"
                      title="Editar platillo"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {puedeEliminar && (
                      <button
                        onClick={() => handleEliminar(item._id, item.nombre)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                        title="Eliminar platillo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && franquicia?._id && (
        <ModalAgregarPlatillo
          franquiciaId={franquicia._id}
          platilloEditar={platilloEditar}
          sucursales={misSucursales}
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
