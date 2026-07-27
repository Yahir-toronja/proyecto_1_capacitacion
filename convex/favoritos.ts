import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Verifica si un usuario tiene guardado un restaurante específico en favoritos.
 */
export const esFavorito = query({
  args: {
    usuarioId: v.optional(v.id("usuarios")),
    sucursalId: v.id("sucursales"),
  },
  handler: async (ctx, { usuarioId, sucursalId }) => {
    if (!usuarioId) return false;
    const fav = await ctx.db
      .query("favoritos")
      .withIndex("por_usuario_y_sucursal", (q) =>
        q.eq("usuarioId", usuarioId).eq("sucursalId", sucursalId)
      )
      .first();

    return Boolean(fav);
  },
});

/**
 * Agrega o remueve un restaurante de los favoritos del usuario (Toggle).
 */
export const toggleFavorito = mutation({
  args: {
    usuarioId: v.id("usuarios"),
    sucursalId: v.id("sucursales"),
  },
  handler: async (ctx, { usuarioId, sucursalId }) => {
    const exist = await ctx.db
      .query("favoritos")
      .withIndex("por_usuario_y_sucursal", (q) =>
        q.eq("usuarioId", usuarioId).eq("sucursalId", sucursalId)
      )
      .first();

    if (exist) {
      await ctx.db.delete(exist._id);
      return false; // Removido
    } else {
      await ctx.db.insert("favoritos", { usuarioId, sucursalId });
      return true; // Agregado
    }
  },
});

/**
 * Lista los restaurantes favoritos guardados por el usuario.
 */
export const listarPorUsuario = query({
  args: { usuarioId: v.optional(v.id("usuarios")) },
  handler: async (ctx, { usuarioId }) => {
    if (!usuarioId) return [];

    const favoritos = await ctx.db
      .query("favoritos")
      .withIndex("por_usuario", (q) => q.eq("usuarioId", usuarioId))
      .collect();

    const resultado = await Promise.all(
      favoritos.map(async (fav) => {
        const sucursal = await ctx.db.get(fav.sucursalId);
        return {
          _id: fav._id,
          sucursalId: fav.sucursalId,
          sucursal,
        };
      })
    );

    return resultado.filter((r) => r.sucursal !== null);
  },
});
