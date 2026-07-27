"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useState, useMemo } from "react";
import { BarChart3, TrendingUp, DollarSign, ShoppingBag, Utensils, Award, Store } from "lucide-react";

export default function ReportesVentasPage() {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const franquicia = usuarioConvex?.personal?.franquicia;

  const misSucursales =
    datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  const pedidosConvex = useQuery(
    api.pedidos.listarPorFranquicia,
    franquicia?._id ? { franquiciaId: franquicia._id } : "skip"
  );

  const [sucursalFiltro, setSucursalFiltro] = useState<string>("todas");
  const [periodoFiltro, setPeriodoFiltro] = useState<string>("mes");

  const metricas = useMemo(() => {
    type PedidoRecord = Record<string, unknown> & {
      _creationTime?: number;
      sucursalId?: string;
      estado?: string;
      itemsDetalle?: Array<{ id: string; nombre: string; cantidad: number; precio: number }>;
      totalCalculado?: number;
      total?: number;
    };
    const listaPedidos = (pedidosConvex || []) as PedidoRecord[];

    // Calcular límite de tiempo según el período seleccionado
    const inicioDia = new Date();
    inicioDia.setHours(0, 0, 0, 0);
    const ahoraMs = Date.now();
    const limiteMs: Record<string, number> = {
      hoy: inicioDia.getTime(),
      semana: ahoraMs - 7 * 24 * 60 * 60 * 1000,
      mes: ahoraMs - 30 * 24 * 60 * 60 * 1000,
      todo: 0,
    };
    const desde = limiteMs[periodoFiltro] ?? 0;

    const filtradosPorSucursal = listaPedidos.filter((p: PedidoRecord) => {
      if (sucursalFiltro !== "todas" && p.sucursalId !== sucursalFiltro) return false;
      // Filtrar por período usando _creationTime (timestamp de Convex)
      if (desde > 0 && p._creationTime && p._creationTime < desde) return false;
      return true;
    });

    const activos = filtradosPorSucursal.filter((p: PedidoRecord) => p.estado !== "cancelado");

    let totalVentas = 0;
    const platillosMap = new Map<string, { nombre: string; cantidad: number; ingreso: number }>();

    for (const p of activos) {
      totalVentas += p.totalCalculado || p.total || 0;
      const itemsUsar = p.itemsDetalle || [];
      for (const item of itemsUsar) {
        const subtotal = (item.precio || 0) * (item.cantidad || 1);
        const actual = platillosMap.get(item.nombre) || { nombre: item.nombre, cantidad: 0, ingreso: 0 };
        platillosMap.set(item.nombre, {
          nombre: item.nombre,
          cantidad: actual.cantidad + (item.cantidad || 1),
          ingreso: actual.ingreso + subtotal,
        });
      }
    }

    const topPlatillos = Array.from(platillosMap.values())
      .sort((a, b) => b.ingreso - a.ingreso)
      .slice(0, 5);

    const totalComandas = activos.length;
    const ticketPromedio = totalComandas > 0 ? totalVentas / totalComandas : 0;

    return {
      totalVentas,
      totalComandas,
      ticketPromedio,
      topPlatillos,
    };
  }, [pedidosConvex, sucursalFiltro, periodoFiltro]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Limpio */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#006847]" />
            Reporte de Ventas y Rendimiento
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Estadísticas financieras y platillos más vendidos de {franquicia?.nombre || "tu cadena"}.
          </p>
        </div>
      </div>

      {/* Selectores de Filtro */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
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
      </div>

      {/* KPI Cards Principal */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Ingresos Totales ($)
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#006847] flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">
            ${metricas.totalVentas.toFixed(2)} MXN
          </p>
          <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Basado en comandas procesadas
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total de Comandas
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{metricas.totalComandas}</p>
          <span className="text-[11px] text-slate-500 font-semibold">
            Pedidos concretados en cocina y mesa
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Ticket Promedio por Mesa
            </span>
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <Utensils className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">
            ${metricas.ticketPromedio.toFixed(2)} MXN
          </p>
          <span className="text-[11px] text-slate-500 font-semibold">
            Promedio gastado por grupo de comensales
          </span>
        </div>
      </div>

      {/* Top 5 Platillos Más Vendidos */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Award className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-extrabold text-slate-900">
            Top Platillos Estrella Más Vendidos
          </h2>
        </div>

        {metricas.topPlatillos.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Aún no hay suficientes ventas registradas para generar el ranking de platillos estrella.
          </p>
        ) : (
          <div className="space-y-3">
            {metricas.topPlatillos.map((p, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-100 text-[#006847] font-black text-xs flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-xs">{p.nombre}</h3>
                    <p className="text-[10px] text-slate-400">{p.cantidad} unidades vendidas</p>
                  </div>
                </div>
                <span className="font-black text-[#006847] text-xs">
                  ${p.ingreso.toFixed(2)} MXN
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
