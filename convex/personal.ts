import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Obtiene todo el personal perteneciente a una franquicia,
 * incluyendo los datos de su usuario y de su sucursal asignada.
 */
export const listarPersonalPorFranquicia = query({
  args: { franquiciaId: v.id("franquicias") },
  handler: async (ctx, { franquiciaId }) => {
    const relaciones = await ctx.db
      .query("personal")
      .withIndex("por_franquicia", (q) => q.eq("franquiciaId", franquiciaId))
      .collect();

    const resultado = await Promise.all(
      relaciones.map(async (rel) => {
        const usuario = await ctx.db.get(rel.usuarioId);
        const sucursal = rel.sucursalId ? await ctx.db.get(rel.sucursalId) : null;
        return {
          ...rel,
          usuario,
          sucursal,
        };
      })
    );

    return resultado;
  },
});

/**
 * Obtiene el personal asignado específicamente a una sucursal.
 */
export const listarPersonalPorSucursal = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    const relaciones = await ctx.db
      .query("personal")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", sucursalId))
      .collect();

    const resultado = await Promise.all(
      relaciones.map(async (rel) => {
        const usuario = await ctx.db.get(rel.usuarioId);
        const sucursal = await ctx.db.get(sucursalId);
        return {
          ...rel,
          usuario,
          sucursal,
        };
      })
    );

    return resultado;
  },
});

/**
 * Registra o asigna un nuevo miembro del personal a la franquicia y sucursal.
 */
export const agregarMiembroPersonal = mutation({
  args: {
    franquiciaId: v.id("franquicias"),
    sucursalId: v.optional(v.id("sucursales")),
    nombre: v.string(),
    email: v.string(),
    telefono: v.optional(v.string()),
    rol: v.union(
      v.literal("dueno_franquicia"),
      v.literal("encargado"),
      v.literal("staff")
    ),
  },
  handler: async (ctx, args) => {
    const emailNorm = args.email.trim().toLowerCase();

    // Buscar si ya existe el usuario por su correo (insensible a mayúsculas/minúsculas)
    const todosUsuarios = await ctx.db.query("usuarios").collect();
    const usuario = todosUsuarios.find(
      (u) => u.email && u.email.trim().toLowerCase() === emailNorm
    );

    let usuarioId = usuario?._id;

    if (!usuarioId) {
      usuarioId = await ctx.db.insert("usuarios", {
        idClerk: `temp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        nombre: args.nombre.trim(),
        email: emailNorm,
        telefono: args.telefono?.trim() || "",
        rolGlobal: "cliente",
      });
    }

    // Verificar si ya tiene una relación de personal
    const relacionExistente = await ctx.db
      .query("personal")
      .withIndex("por_usuario", (q) => q.eq("usuarioId", usuarioId!))
      .first();

    if (relacionExistente) {
      await ctx.db.patch(relacionExistente._id, {
        franquiciaId: args.franquiciaId,
        sucursalId: args.sucursalId,
        rol: args.rol,
      });
      return relacionExistente._id;
    }

    const personalId = await ctx.db.insert("personal", {
      usuarioId: usuarioId,
      franquiciaId: args.franquiciaId,
      sucursalId: args.sucursalId,
      rol: args.rol,
    });

    return personalId;
  },
});

/**
 * Asigna o cambia la sucursal / rol de un miembro del personal.
 */
export const actualizarPersonal = mutation({
  args: {
    personalId: v.id("personal"),
    sucursalId: v.optional(v.id("sucursales")),
    rol: v.union(
      v.literal("dueno_franquicia"),
      v.literal("encargado"),
      v.literal("staff")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.personalId, {
      sucursalId: args.sucursalId,
      rol: args.rol,
    });
    return true;
  },
});

/**
 * Elimina la asignación de personal de la franquicia.
 */
export const removerMiembroPersonal = mutation({
  args: { personalId: v.id("personal") },
  handler: async (ctx, { personalId }) => {
    await ctx.db.delete(personalId);
    return true;
  },
});
