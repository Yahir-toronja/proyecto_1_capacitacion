import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Obtiene todas las mesas registradas para una sucursal.
 */
export const listarPorSucursal = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    return await ctx.db
      .query("mesas")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", sucursalId))
      .collect();
  },
});

/**
 * Genera de forma masiva o rápida un grupo de mesas para una sucursal recién creada.
 */
export const generarMesasIniciales = mutation({
  args: {
    sucursalId: v.id("sucursales"),
    cantidad: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const totalMesas = args.cantidad || 8;
    const creadas: string[] = [];

    for (let i = 1; i <= totalMesas; i++) {
      const tipo = i <= 4 ? "estandar" : i <= 6 ? "terraza" : "vip";
      const cap = i <= 4 ? 4 : i <= 6 ? 6 : 2;

      const mesaId = await ctx.db.insert("mesas", {
        sucursalId: args.sucursalId,
        idNumero: `M-${i < 10 ? "0" + i : i}`,
        capacidad: cap,
        tipoMesa: tipo as "estandar" | "terraza" | "vip" | "barra",
        estado: "disponible",
        posicionX: (i % 4) * 120 + 20,
        posicionY: Math.floor(i / 4) * 120 + 20,
      });
      creadas.push(mesaId);
    }

    return creadas;
  },
});

/**
 * Actualiza la posición 2D (X, Y) de una mesa en el plano interactivo.
 */
export const actualizarPosicionMesa = mutation({
  args: {
    mesaId: v.id("mesas"),
    posicionX: v.number(),
    posicionY: v.number(),
  },
  handler: async (ctx, { mesaId, posicionX, posicionY }) => {
    await ctx.db.patch(mesaId, { posicionX, posicionY });
    return true;
  },
});

/**
 * Crea una mesa individual con parámetros personalizados.
 */
export const crearMesa = mutation({
  args: {
    sucursalId: v.id("sucursales"),
    idNumero: v.string(), // Ej. "Mesa 1", "Mesa VIP 2", "Terraza 3"
    capacidad: v.number(),
    tipoMesa: v.optional(
      v.union(
        v.literal("estandar"),
        v.literal("terraza"),
        v.literal("vip"),
        v.literal("barra")
      )
    ),
    estado: v.optional(
      v.union(
        v.literal("disponible"),
        v.literal("ocupada"),
        v.literal("reservada")
      )
    ),
  },
  handler: async (ctx, args) => {
    const tipoFinal = (args.tipoMesa as "estandar" | "terraza" | "vip" | "barra") || "estandar";

    const mesaId = await ctx.db.insert("mesas", {
      sucursalId: args.sucursalId,
      idNumero: args.idNumero.trim(),
      capacidad: args.capacidad,
      tipoMesa: tipoFinal,
      estado: args.estado || "disponible",
    });
    return mesaId;
  },
});

/**
 * Cambia el estado directo de una mesa (disponible <-> ocupada <-> reservada).
 */
export const cambiarEstadoMesa = mutation({
  args: {
    mesaId: v.id("mesas"),
    nuevoEstado: v.union(
      v.literal("disponible"),
      v.literal("ocupada"),
      v.literal("reservada")
    ),
  },
  handler: async (ctx, { mesaId, nuevoEstado }) => {
    await ctx.db.patch(mesaId, { estado: nuevoEstado });
    return true;
  },
});

/**
 * Elimina una mesa de la sucursal.
 */
export const eliminarMesa = mutation({
  args: { mesaId: v.id("mesas") },
  handler: async (ctx, { mesaId }) => {
    await ctx.db.delete(mesaId);
    return true;
  },
});
