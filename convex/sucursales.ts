import { query, mutation } from "./_generated/server";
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
    return Math.round((suma / resennas.length) * 10) / 10;
  },
});

/**
 * Devuelve todas las sucursales activas junto con su calificación
 * calculada como promedio de reseñas.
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

          return { ...suc, calificacion, totalResennas: resennas.length };
        }),
    );

    return resultado;
  },
});

export const crearSucursalInicial = mutation({
  args: {
    franquiciaId: v.id("franquicias"),
    nombre: v.string(),
    direccion: v.string(),
    ciudad: v.string(),
    estado: v.string(),
    pais: v.string(),
    postal: v.string(),
    capacidad: v.number(),
    tipoDeComida: v.string(),
    horarios: v.string(),
    lat: v.optional(v.number()),
    lng: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const lat = args.lat ?? 19.4326; // Default a CDMX si no se pasa lat
    const lng = args.lng ?? -99.1332; // Default a CDMX si no se pasa lng

    const sucursalId = await ctx.db.insert("sucursales", {
      franquiciaId: args.franquiciaId,
      nombre: args.nombre,
      direccion: args.direccion,
      ciudad: args.ciudad,
      estado: args.estado,
      pais: args.pais,
      postal: args.postal,
      capacidad: args.capacidad,
      maxPersonasPorReserva: 8,
      tipoDeComida: args.tipoDeComida,
      horarios: args.horarios,
      ubicacion: { lat, lng },
      activo: false,
    });

    return sucursalId;
  },
});

export const listarPorFranquicia = query({
  args: { franquiciaId: v.id("franquicias") },
  handler: async (ctx, { franquiciaId }) => {
    return await ctx.db
      .query("sucursales")
      .withIndex("por_franquicia", (q) => q.eq("franquiciaId", franquiciaId))
      .collect();
  },
});

export const crearSucursal = mutation({
  args: {
    franquiciaId: v.id("franquicias"),
    nombre: v.string(),
    descripcion: v.optional(v.string()),
    direccion: v.string(),
    ciudad: v.string(),
    estado: v.string(),
    pais: v.string(),
    postal: v.string(),
    telefono: v.optional(v.string()),
    horarios: v.string(),
    capacidad: v.number(),
    maxPersonasPorReserva: v.optional(v.number()),
    tipoDeComida: v.string(),
    activo: v.boolean(),
    zona: v.optional(v.string()),
    precios: v.optional(v.string()),
    fotos: v.optional(v.array(v.string())),
    lat: v.optional(v.number()),
    lng: v.optional(v.number()),
    horariosReserva: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const lat = args.lat ?? 19.4326;
    const lng = args.lng ?? -99.1332;

    const sucursalId = await ctx.db.insert("sucursales", {
      franquiciaId: args.franquiciaId,
      nombre: args.nombre,
      descripcion: args.descripcion,
      direccion: args.direccion,
      ciudad: args.ciudad,
      estado: args.estado,
      pais: args.pais,
      postal: args.postal,
      telefono: args.telefono,
      horarios: args.horarios,
      capacidad: args.capacidad,
      maxPersonasPorReserva: args.maxPersonasPorReserva ?? 8,
      tipoDeComida: args.tipoDeComida,
      activo: args.activo,
      zona: args.zona,
      precios: args.precios,
      fotos: args.fotos,
      horariosReserva: args.horariosReserva,
      ubicacion: { lat, lng },
    });

    return sucursalId;
  },
});

export const actualizarSucursal = mutation({
  args: {
    sucursalId: v.id("sucursales"),
    nombre: v.string(),
    descripcion: v.optional(v.string()),
    direccion: v.string(),
    ciudad: v.string(),
    estado: v.string(),
    pais: v.string(),
    postal: v.string(),
    telefono: v.optional(v.string()),
    horarios: v.string(),
    capacidad: v.number(),
    maxPersonasPorReserva: v.optional(v.number()),
    tipoDeComida: v.string(),
    activo: v.boolean(),
    zona: v.optional(v.string()),
    precios: v.optional(v.string()),
    fotos: v.optional(v.array(v.string())),
    lat: v.optional(v.number()),
    lng: v.optional(v.number()),
    horariosReserva: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { sucursalId, lat, lng, ...resto } = args;

    const actual = await ctx.db.get(sucursalId);
    if (!actual) throw new Error("Sucursal no encontrada");

    const ubicacion = {
      lat: lat ?? actual.ubicacion?.lat ?? 19.4326,
      lng: lng ?? actual.ubicacion?.lng ?? -99.1332,
    };

    await ctx.db.patch(sucursalId, {
      ...resto,
      ubicacion,
    });

    return true;
  },
});

export const eliminarSucursal = mutation({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    await ctx.db.delete(sucursalId);
    return true;
  },
});
