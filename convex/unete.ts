import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const setupFranquicia = mutation({
  args: {
    nombre: v.string(),
    apellidos: v.string(),
    correo: v.string(),
    telefono: v.string(),
    nombreRestaurante: v.string(),
    funcion: v.string(),
    numeroDeSucursales: v.string(),
    comoAyudarte: v.string(),
  },
  handler: async (ctx, args) => {
    // Buscar si ya existe una franquicia registrada con el mismo nombre o correo
    const existente = await ctx.db
      .query("franquicias")
      .filter((q) =>
        q.or(
          q.eq(q.field("nombre"), args.nombreRestaurante),
          q.eq(q.field("correo"), args.correo)
        )
      )
      .first();

    if (existente) {
      return existente._id;
    }

    const franquiciaId = await ctx.db.insert("franquicias", {
      nombre: args.nombreRestaurante,
      correo: args.correo,
      plan: "basico", // Por defecto
      nombreRepresentante: `${args.nombre} ${args.apellidos}`,
      telefono: args.telefono,
      numeroDeSucursales: args.numeroDeSucursales,
      comoAyudarte: args.comoAyudarte,
      estatus: "pendiente",
    });

    return franquiciaId;
  },
});
