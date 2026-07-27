import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Obtiene los platillos del menú de la franquicia o de una sucursal específica.
 */
export const listarPorFranquicia = query({
  args: { franquiciaId: v.id("franquicias") },
  handler: async (ctx, { franquiciaId }) => {
    return await ctx.db
      .query("menu")
      .withIndex("por_franquicia", (q) => q.eq("franquiciaId", franquiciaId))
      .collect();
  },
});

/**
 * Obtiene los platillos de una sucursal específica (incluye precio personalizado si existe).
 */
export const listarPorSucursal = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    const sucursal = await ctx.db.get(sucursalId);
    if (!sucursal) return [];

    const platillosFranquicia = await ctx.db
      .query("menu")
      .withIndex("por_franquicia", (q) => q.eq("franquiciaId", sucursal.franquiciaId))
      .collect();

    return platillosFranquicia
      .filter((p) => p.activo)
      .map((p) => {
        const precioCustom = p.preciosPorSucursal?.find((ps) => ps.sucursalId === sucursalId)?.precio;
        return {
          ...p,
          precioSucursal: precioCustom ?? p.precio,
          tienePrecioPersonalizado: precioCustom !== undefined,
        };
      });
  },
});

/**
 * Agrega un nuevo platillo al menú.
 */
export const crearPlatillo = mutation({
  args: {
    franquiciaId: v.id("franquicias"),
    sucursalId: v.optional(v.id("sucursales")),
    nombre: v.string(),
    precio: v.number(),
    categoria: v.optional(v.string()),
    descripcion: v.optional(v.string()),
    urlImagen: v.optional(v.string()),
    ingredientes: v.optional(v.string()),
    orden: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const platilloId = await ctx.db.insert("menu", {
      franquiciaId: args.franquiciaId,
      sucursalId: args.sucursalId,
      nombre: args.nombre.trim(),
      precio: args.precio,
      categoria: args.categoria?.trim() || "General",
      preciosPorSucursal: args.sucursalId ? [{ sucursalId: args.sucursalId, precio: args.precio }] : [],
      orden: args.orden ?? 1,
      descripcion: args.descripcion?.trim(),
      urlImagen: args.urlImagen?.trim(),
      ingredientes: args.ingredientes?.trim(),
      activo: true,
    });
    return platilloId;
  },
});

/**
 * Modifica la información general de un platillo (nombre, precio base global, etc.)
 */
export const editarPlatillo = mutation({
  args: {
    menuId: v.id("menu"),
    nombre: v.string(),
    precio: v.number(),
    categoria: v.optional(v.string()),
    descripcion: v.optional(v.string()),
    urlImagen: v.optional(v.string()),
    ingredientes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { menuId, ...resto } = args;
    await ctx.db.patch(menuId, {
      nombre: resto.nombre.trim(),
      precio: resto.precio,
      categoria: resto.categoria?.trim() || "General",
      descripcion: resto.descripcion?.trim(),
      urlImagen: resto.urlImagen?.trim(),
      ingredientes: resto.ingredientes?.trim(),
    });
    return true;
  },
});

/**
 * Define o elimina un precio personalizado de un platillo para una sucursal específica.
 */
export const establecerPrecioSucursal = mutation({
  args: {
    menuId: v.id("menu"),
    sucursalId: v.id("sucursales"),
    precioPersonalizado: v.optional(v.number()),
  },
  handler: async (ctx, { menuId, sucursalId, precioPersonalizado }) => {
    const platillo = await ctx.db.get(menuId);
    if (!platillo) throw new Error("Platillo no encontrado");

    const listaActual = platillo.preciosPorSucursal || [];
    const filtrada = listaActual.filter((ps) => ps.sucursalId !== sucursalId);

    if (precioPersonalizado !== undefined && precioPersonalizado !== null) {
      filtrada.push({ sucursalId, precio: precioPersonalizado });
    }

    await ctx.db.patch(menuId, { preciosPorSucursal: filtrada });
    return true;
  },
});

/**
 * Cambia el estado de activación de un platillo.
 */
export const toggleActivoPlatillo = mutation({
  args: { menuId: v.id("menu"), activo: v.boolean() },
  handler: async (ctx, { menuId, activo }) => {
    await ctx.db.patch(menuId, { activo });
    return true;
  },
});

/**
 * Elimina un platillo del menú.
 */
export const eliminarPlatillo = mutation({
  args: { menuId: v.id("menu") },
  handler: async (ctx, { menuId }) => {
    await ctx.db.delete(menuId);
    return true;
  },
});
