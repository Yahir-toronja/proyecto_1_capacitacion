"use client";

import {
  Utensils,
  CheckCircle2,
  ChefHat,
  ShoppingBag,
  XCircle,
  Timer,
} from "lucide-react";

export interface ItemDetalle {
  id: string;
  nombre: string;
  cantidad: number;
  notas?: string;
  precio: number;
}

export interface PedidoItem {
  _id?: string;
  id: string;
  _creationTime?: number;
  sucursalId?: string;
  tipo: "mesa" | "recogida" | "para_llevar" | "recoger";
  estado: "recibido" | "en_preparacion" | "listo" | "entregado" | "cancelado";
  sucursalNombre?: string;
  clienteNombre?: string;
  mesaNombre?: string;
  itemsDetalle?: ItemDetalle[];
  totalCalculado?: number;
  cliente?: string;
  hora?: string;
  numeroMesa?: string;
  items?: ItemDetalle[];
  total?: number;
}

interface TarjetaPedidoProps {
  pedido: PedidoItem;
  procesandoId?: string | null;
  puedeCancelar?: boolean;
  onAvanzarEstado: (
    pedidoId: string,
    siguienteEstado: "recibido" | "en_preparacion" | "listo" | "entregado" | "cancelado"
  ) => void;
  onCancelarPedido?: (pedidoId: string) => void;
}

function tiempoRelativo(creationTime?: number): string {
  if (!creationTime) return "";
  const diffMs = Date.now() - creationTime;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Hace menos de 1 min";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  return `Hace ${diffH} h ${diffMin % 60} min`;
}

export function TarjetaPedido({
  pedido,
  procesandoId,
  puedeCancelar = true,
  onAvanzarEstado,
  onCancelarPedido,
}: TarjetaPedidoProps) {
  const pedidoIdFinal = pedido._id || pedido.id;
  const nombreCliente = pedido.clienteNombre || pedido.cliente || "Cliente Anonimo";
  const nombreMesa = pedido.mesaNombre || pedido.numeroMesa;
  const itemsMostrar = pedido.itemsDetalle || pedido.items || [];
  const totalMostrar = pedido.totalCalculado ?? pedido.total ?? 0;
  const tiempoTexto = tiempoRelativo(pedido._creationTime);
  const diffMin = pedido._creationTime ? Math.floor((Date.now() - pedido._creationTime) / 60000) : 0;
  const esUrgente = pedido.estado === "recibido" && diffMin >= 15;
  const esAlerta = pedido.estado === "en_preparacion" && diffMin >= 25;

  return (
    <div className={`bg-white border rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between transition-all ${pedido.estado === "recibido" ? esUrgente ? "border-red-400 bg-red-50/30" : "border-amber-200 bg-amber-50/20" : pedido.estado === "en_preparacion" ? esAlerta ? "border-orange-400 bg-orange-50/20" : "border-blue-200 bg-blue-50/20" : pedido.estado === "listo" ? "border-emerald-300 bg-emerald-50/30" : pedido.estado === "cancelado" ? "border-red-200 bg-red-50/30 opacity-60" : "border-slate-200 opacity-75"}`}>
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs gap-2">
          <span className={`font-bold px-2.5 py-1 rounded-full uppercase tracking-wider text-[10px] shrink-0 ${
            pedido.estado === "recibido" 
              ? esUrgente ? "bg-red-100 text-red-800 border border-red-300 font-black" : "bg-slate-100 text-slate-800 border border-slate-200" 
              : pedido.estado === "en_preparacion" 
              ? esAlerta ? "bg-red-100 text-red-800 border border-red-300 font-black" : "bg-emerald-50 text-[#006847] border border-emerald-200" 
              : pedido.estado === "listo" 
              ? "bg-[#006847] text-white" 
              : pedido.estado === "cancelado" 
              ? "bg-red-50 text-red-700 border border-red-200" 
              : "bg-slate-100 text-slate-600 border border-slate-200"
          }`}>
            {pedido.estado === "recibido" && (esUrgente ? "⚠️ Urgente" : "Pendiente en Cocina")}
            {pedido.estado === "en_preparacion" && (esAlerta ? "⚠️ Demorado" : "En Preparación")}
            {pedido.estado === "listo" && "¡Listo para Servir!"}
            {pedido.estado === "entregado" && "Entregado"}
            {pedido.estado === "cancelado" && "Cancelado"}
          </span>
          {tiempoTexto && (
            <span className={`flex items-center gap-1 font-mono text-[11px] shrink-0 ${esUrgente || esAlerta ? "text-red-600 font-bold" : "text-slate-400"}`}>
              <Timer className="w-3 h-3" />
              {tiempoTexto}
            </span>
          )}
        </div>
        <div className="space-y-0.5 border-b border-slate-100 pb-2">
          <h3 className="font-extrabold text-slate-900 text-sm">{nombreCliente}</h3>
          <p className="text-xs text-slate-500 flex items-center gap-1 font-medium flex-wrap">
            {nombreMesa ? (<><Utensils className="w-3 h-3 text-[#006847] shrink-0" /><span>Mesa: {nombreMesa}</span></>) : (<><ShoppingBag className="w-3 h-3 text-slate-600 shrink-0" /><span>Para llevar</span></>)}
            {pedido.sucursalNombre && <span className="text-slate-400"> - {pedido.sucursalNombre}</span>}
          </p>
        </div>
        <div className="space-y-1.5 pt-1">
          {itemsMostrar.map((item, idx) => (
            <div key={idx} className="flex items-start justify-between gap-2 text-xs">
              <div className="flex items-start gap-1.5 min-w-0">
                <span className="font-extrabold text-[#006847] bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">{item.cantidad}x</span>
                <div>
                  <span className="font-semibold text-slate-800 truncate block">{item.nombre}</span>
                  {item.notas && <span className="text-[10px] text-amber-700 italic block">Nota: {item.notas}</span>}
                </div>
              </div>
              <span className="font-bold text-slate-600 shrink-0">${(item.precio * item.cantidad).toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="pt-3 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between font-black text-sm">
          <span className="text-slate-500 uppercase text-[11px] font-bold">Total Comanda:</span>
          <span className="text-[#006847]">${totalMostrar.toFixed(2)}</span>
        </div>
        {pedido.estado !== "entregado" && pedido.estado !== "cancelado" && (
          <div className="flex items-center gap-2">
            {pedido.estado === "recibido" && (
              <button type="button" disabled={procesandoId === pedidoIdFinal} onClick={() => onAvanzarEstado(pedidoIdFinal, "en_preparacion")} className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
                <ChefHat className="w-3.5 h-3.5" /><span>Iniciar Preparacion</span>
              </button>
            )}
            {pedido.estado === "en_preparacion" && (
              <button type="button" disabled={procesandoId === pedidoIdFinal} onClick={() => onAvanzarEstado(pedidoIdFinal, "listo")} className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
                <CheckCircle2 className="w-3.5 h-3.5" /><span>Marcar Listo</span>
              </button>
            )}
            {pedido.estado === "listo" && (
              <button type="button" disabled={procesandoId === pedidoIdFinal} onClick={() => onAvanzarEstado(pedidoIdFinal, "entregado")} className="flex-1 py-2 bg-[#006847] hover:bg-[#005137] text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
                <CheckCircle2 className="w-3.5 h-3.5" /><span>Marcar Entregado</span>
              </button>
            )}
            {puedeCancelar && onCancelarPedido && (
              <button type="button" disabled={procesandoId === pedidoIdFinal} onClick={() => onCancelarPedido(pedidoIdFinal)} className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors shrink-0" title="Cancelar comanda">
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
