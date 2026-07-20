import { query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Devuelve la calificación promedio de una sucursal calculada
 * dinámicamente a partir de sus reseñas.
 * Si no tiene reseñas, devuelve null.
 */
export const calificacionDeSucursal = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    const resennas = await ctx.db
      .query("resennas")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", sucursalId))
      .collect();

    if (resennas.length === 0) return null;

    const suma = resennas.reduce((acc, r) => acc + r.calificacion, 0);
    return Math.round((suma / resennas.length) * 10) / 10; // 1 decimal
  },
});

/**
 * Devuelve todas las sucursales activas junto con su calificación
 * calculada como promedio de reseñas.
 * Útil para el home / listados.
 */
export const listarConCalificacion = query({
  args: {},
  handler: async (ctx) => {
    const sucursales = await ctx.db
      .query("sucursales")
      .collect();

    const resultado = await Promise.all(
      sucursales
        .filter((s) => s.activo)
        .map(async (suc) => {
          const resennas = await ctx.db
            .query("resennas")
            .withIndex("por_sucursal", (q) => q.eq("sucursalId", suc._id))
            .collect();

          const calificacion =
            resennas.length === 0
              ? null
              : Math.round(
                  (resennas.reduce((acc, r) => acc + r.calificacion, 0) /
                    resennas.length) *
                    10,
                ) / 10;

          return { ...suc, calificacion };
        }),
    );

    return resultado;
  },
});
