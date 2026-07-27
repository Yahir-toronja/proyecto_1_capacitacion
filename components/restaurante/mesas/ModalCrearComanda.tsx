"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { X, Utensils, Plus, Minus, CheckCircle2, AlertCircle, ShoppingBag } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface ModalCrearComandaProps {
  franquiciaId: Id<"franquicias">;
  sucursalId: Id<"sucursales">;
  sucursales?: Array<{ _id: Id<"sucursales">; nombre: string; ciudad: string }>;
  mesaId?: Id<"mesas">;
  nombreMesa?: string;
  procesando: boolean;
  onClose: () => void;
  onSubmit: (datos: {
    sucursalId: Id<"sucursales">;
    mesaId?: Id<"mesas">;
    tipo: "mesa" | "recoger";
    items: Array<{
      menuId: Id<"menu">;
      cantidad: number;
      precioUnitario: number;
      notas?: string;
    }>;
  }) => Promise<void>;
}

interface PlatilloItem {
  _id: Id<"menu">;
  nombre: string;
  precio: number;
  activo?: boolean;
}

export function ModalCrearComanda({
  franquiciaId,
  sucursalId,
  sucursales,
  mesaId,
  nombreMesa,
  procesando,
  onClose,
  onSubmit,
}: ModalCrearComandaProps) {
  const [selectedSucursalId, setSelectedSucursalId] = useState<Id<"sucursales">>(sucursalId);
  const platillos = useQuery(api.menu.listarPorSucursal, { sucursalId: selectedSucursalId });
  const [carrito, setCarrito] = useState<Map<string, { menuId: Id<"menu">; nombre: string; precio: number; cantidad: number; notas?: string }>>(new Map());
  const [tipo, setTipo] = useState<"mesa" | "recoger">(mesaId ? "mesa" : "recoger");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function agregarPlatillo(p: PlatilloItem) {
    setCarrito((prev) => {
      const nuevo = new Map(prev);
      const itemExistente = nuevo.get(p._id);
      if (itemExistente) {
        nuevo.set(p._id, { ...itemExistente, cantidad: itemExistente.cantidad + 1 });
      } else {
        nuevo.set(p._id, {
          menuId: p._id,
          nombre: p.nombre,
          precio: p.precio,
          cantidad: 1,
        });
      }
      return nuevo;
    });
  }

  function reducirPlatillo(pId: string) {
    setCarrito((prev) => {
      const nuevo = new Map(prev);
      const itemExistente = nuevo.get(pId);
      if (!itemExistente) return prev;
      if (itemExistente.cantidad <= 1) {
        nuevo.delete(pId);
      } else {
        nuevo.set(pId, { ...itemExistente, cantidad: itemExistente.cantidad - 1 });
      }
      return nuevo;
    });
  }

  const itemsCarrito = Array.from(carrito.values());
  const totalCalculado = itemsCarrito.reduce((acc, it) => acc + it.precio * it.cantidad, 0);

  async function handleEnviar() {
    if (itemsCarrito.length === 0) {
      setErrorMsg("Debes agregar al menos un platillo a la comanda.");
      return;
    }

    try {
      setErrorMsg(null);
      await onSubmit({
        sucursalId: selectedSucursalId,
        mesaId: tipo === "mesa" ? mesaId : undefined,
        tipo,
        items: itemsCarrito.map((it) => ({
          menuId: it.menuId,
          cantidad: it.cantidad,
          precioUnitario: it.precio,
          notas: it.notas,
        })),
      });
    } catch (e: unknown) {
      console.error(e);
      const msg = e instanceof Error ? e.message : "Error al enviar la comanda.";
      setErrorMsg(msg);
    }
  }

  const listaPlatillos = (platillos || []) as PlatilloItem[];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Header POS */}
        <div className="bg-[#004d34] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-bold">
              <Utensils className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">
                {nombreMesa ? `Nueva Comanda para ${nombreMesa}` : "Nueva Comanda en Local"}
              </h3>
              <p className="text-xs text-emerald-200">
                Selecciona los platillos del menú de la sucursal.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto flex-1">
          {/* Platillos disponibles */}
          <div className="space-y-3 border-r md:border-slate-100 pr-0 md:pr-4">
            {sucursales && sucursales.length > 1 && (
              <div className="mb-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Sucursal Destino
                </label>
                <select
                  value={selectedSucursalId}
                  onChange={(e) => {
                    setSelectedSucursalId(e.target.value as Id<"sucursales">);
                    setCarrito(new Map());
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#006847]"
                >
                  {sucursales.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.nombre} ({s.ciudad})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Platillos del Menú
            </h4>

            {listaPlatillos.length === 0 ? (
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center text-xs text-slate-400">
                No hay platillos registrados en el menú de esta sucursal. Agrégalos en el módulo de Menú.
              </div>
            ) : (
              <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                {listaPlatillos
                  .filter((p: PlatilloItem) => p.activo)
                  .map((p: PlatilloItem) => (
                    <div
                      key={p._id}
                      className="p-3 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 rounded-2xl flex items-center justify-between transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-slate-900 text-xs truncate">{p.nombre}</p>
                        <p className="text-xs text-[#006847] font-extrabold mt-0.5">
                          ${p.precio.toFixed(2)} MXN
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => agregarPlatillo(p)}
                        className="bg-[#006847] hover:bg-[#005137] text-white p-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Agregar</span>
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Carrito de Comanda */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                <span>Resumen de Comanda</span>
                <span className="text-[#006847] font-extrabold">{itemsCarrito.length} ítems</span>
              </h4>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {itemsCarrito.length === 0 ? (
                <div className="p-8 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400 space-y-2">
                  <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
                  <p>Aún no has seleccionado platillos.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[35vh] overflow-y-auto pr-1">
                  {itemsCarrito.map((it) => (
                    <div
                      key={it.menuId}
                      className="bg-white border border-slate-200 p-3 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{it.nombre}</p>
                        <p className="text-slate-500 text-[11px]">
                          ${it.precio.toFixed(2)} x {it.cantidad} ={" "}
                          <strong className="text-slate-800">
                            ${(it.precio * it.cantidad).toFixed(2)}
                          </strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => reducirPlatillo(it.menuId)}
                          className="w-6 h-6 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center font-bold"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-extrabold text-slate-900">
                          {it.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            agregarPlatillo({ _id: it.menuId, nombre: it.nombre, precio: it.precio })
                          }
                          className="w-6 h-6 bg-[#006847] hover:bg-[#005137] text-white rounded-lg flex items-center justify-center font-bold"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Subtotal & Envio */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-slate-600">Total Comanda:</span>
                <span className="text-xl font-extrabold text-[#006847]">
                  ${totalCalculado.toFixed(2)} MXN
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={procesando || itemsCarrito.length === 0}
                  onClick={handleEnviar}
                  className="flex-1 py-2.5 rounded-xl bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {procesando ? (
                    <span>Enviando...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Abrir Comanda</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
