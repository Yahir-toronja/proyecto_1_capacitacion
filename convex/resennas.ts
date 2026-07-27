import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Obtiene todas las reseñas registradas para una sucursal con datos del cliente.
 */
export const listarPorSucursal = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    const resennas = await ctx.db
      .query("resennas")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", sucursalId))
      .collect();

    const usuarios = await ctx.db.query("usuarios").collect();
    const usuarioMap = new Map(usuarios.map((u) => [u._id, u]));

    return resennas.map((r) => {
      const cliente = r.clienteId ? usuarioMap.get(r.clienteId) : null;
      return {
        ...r,
        nombreCliente: cliente?.nombre || "Comensal Anónimo",
      };
    });
  },
});

/**
 * Crea una nueva reseña en Convex DB para una sucursal.
 */
export const crearResenna = mutation({
  args: {
    sucursalId: v.id("sucursales"),
    calificacion: v.number(),
    comentario: v.optional(v.string()),
    clienteId: v.optional(v.id("usuarios")),
    nombreAnonimo: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.calificacion < 1 || args.calificacion > 5) {
      throw new Error("La calificación debe ser entre 1 y 5 estrellas.");
    }

    let idClienteUsar = args.clienteId;

    // Si no hay clienteId, buscar o crear un usuario ficticio para la reseña pública
    if (!idClienteUsar) {
      const nombreFinal = args.nombreAnonimo?.trim() || "Comensal Registrado";
      const existente = await ctx.db
        .query("usuarios")
        .filter((q) => q.eq(q.field("nombre"), nombreFinal))
        .first();

      if (existente) {
        idClienteUsar = existente._id;
      } else {
        idClienteUsar = await ctx.db.insert("usuarios", {
          idClerk: "public_reviewer_" + Date.now(),
          nombre: nombreFinal,
          email: "comensal@ejemplo.com",
          telefono: "0000000000",
          rolGlobal: "cliente",
        });
      }
    }

    const resennaId = await ctx.db.insert("resennas", {
      sucursalId: args.sucursalId,
      clienteId: idClienteUsar,
      calificacion: args.calificacion,
      comentario: args.comentario?.trim(),
    });

    return resennaId;
  },
});
