import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

import { FunctionReference } from "convex/server";

const emailsApi = api.emails as unknown as Record<string, FunctionReference<"action">>;

export const registrarRestauranteCompleto = mutation({
  args: {
    // Datos de Franquicia
    franquiciaNombre: v.string(),
    franquiciaPlan: v.union(
      v.literal("basico"),
      v.literal("profesional"),
      v.literal("premium")
    ),
    franquiciaCorreo: v.string(),
    franquiciaWeb: v.optional(v.string()),

    // Datos de Sucursal
    sucursalNombre: v.string(),
    descripcion: v.optional(v.string()),
    lat: v.number(),
    lng: v.number(),
    ciudad: v.string(),
    estado: v.string(),
    pais: v.string(),
    postal: v.string(),
    direccion: v.string(),
    telefono: v.optional(v.string()),
    horarios: v.string(),
    capacidad: v.number(),
    tipoDeComida: v.string(),
    zona: v.optional(v.string()),
    precios: v.optional(v.string()),
    etiquetas: v.optional(v.array(v.string())),
    fotos: v.optional(v.array(v.string())),
    horariosReserva: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    // 1. Verificación de Autenticación
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("No autenticado. Debes iniciar sesión para registrar un restaurante.");
    }

    const emailNorm = (identity.email || args.franquiciaCorreo).trim().toLowerCase();

    // 2. Insertar Franquicia
    const franquiciaId = await ctx.db.insert("franquicias", {
      nombre: args.franquiciaNombre,
      plan: args.franquiciaPlan,
      correo: args.franquiciaCorreo,
      paginaWeb: args.franquiciaWeb,
      estatus: "aprobada", // Registro directo por admin
    });

    // 3. Insertar Sucursal
    const sucursalId = await ctx.db.insert("sucursales", {
      franquiciaId,
      nombre: args.sucursalNombre,
      descripcion: args.descripcion,
      ubicacion: { lat: args.lat, lng: args.lng },
      ciudad: args.ciudad,
      estado: args.estado,
      pais: args.pais,
      postal: args.postal,
      direccion: args.direccion,
      telefono: args.telefono,
      horarios: args.horarios,
      activo: true,
      capacidad: args.capacidad,
      tipoDeComida: args.tipoDeComida,
      zona: args.zona,
      paginaWeb: args.franquiciaWeb,
      precios: args.precios,
      etiquetas: args.etiquetas,
      fotos: args.fotos,
      horariosReserva: args.horariosReserva,
    });

    // 4. Vincular usuario a la franquicia recién creada
    const usuarioExistente = await ctx.db
      .query("usuarios")
      .filter((q) => q.eq(q.field("idClerk"), identity.subject))
      .first();

    let usuarioId = usuarioExistente?._id;

    if (!usuarioId) {
      usuarioId = await ctx.db.insert("usuarios", {
        idClerk: identity.subject,
        nombre: identity.name || args.franquiciaNombre,
        email: emailNorm,
        telefono: args.telefono || "",
        rolGlobal: "cliente",
      });
    }

    const personalExistente = await ctx.db
      .query("personal")
      .withIndex("por_usuario", (q) => q.eq("usuarioId", usuarioId!))
      .first();

    if (!personalExistente) {
      await ctx.db.insert("personal", {
        usuarioId,
        franquiciaId,
        sucursalId,
        rol: "dueno_franquicia",
      });
    }

    return { franquiciaId, sucursalId };
  },
});

export const obtenerSolicitudesPendientes = query({
  handler: async (ctx) => {
    const pendientes = await ctx.db
      .query("franquicias")
      .filter((q) => q.eq(q.field("estatus"), "pendiente"))
      .collect();

    const resultados = await Promise.all(
      pendientes.map(async (franquicia) => {
        const sucursales = await ctx.db
          .query("sucursales")
          .filter((q) => q.eq(q.field("franquiciaId"), franquicia._id))
          .collect();
        return {
          ...franquicia,
          sucursales,
        };
      })
    );

    return resultados;
  },
});

export const aprobarFranquicia = mutation({
  args: {
    franquiciaId: v.id("franquicias"),
    idClerk: v.string(), // ID generado por la API de Clerk
    nombreUsuario: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    // 1. Actualizar estatus de franquicia
    await ctx.db.patch(args.franquiciaId, { estatus: "aprobada" });

    const franquicia = await ctx.db.get(args.franquiciaId);

    // 2. Activar sucursales
    const sucursales = await ctx.db
      .query("sucursales")
      .filter((q) => q.eq(q.field("franquiciaId"), args.franquiciaId))
      .collect();

    for (const sucursal of sucursales) {
      await ctx.db.patch(sucursal._id, { activo: true });
    }

    // 3. Crear o reutilizar usuario en nuestra tabla
    const usuarioExistente = await ctx.db
      .query("usuarios")
      .filter((q) =>
        q.or(
          q.eq(q.field("idClerk"), args.idClerk),
          q.eq(q.field("email"), args.email)
        )
      )
      .first();

    let usuarioId = usuarioExistente?._id;

    if (!usuarioId) {
      usuarioId = await ctx.db.insert("usuarios", {
        idClerk: args.idClerk,
        nombre: args.nombreUsuario,
        email: args.email,
        telefono: "Por definir",
        rolGlobal: "cliente",
      });
    }

    // 4. Crear el enlace personal si no existe previamente
    const personalExistente = await ctx.db
      .query("personal")
      .withIndex("por_usuario", (q) => q.eq("usuarioId", usuarioId!))
      .first();

    if (!personalExistente) {
      await ctx.db.insert("personal", {
        usuarioId: usuarioId,
        franquiciaId: args.franquiciaId,
        rol: "dueno_franquicia",
      });
    } else {
      await ctx.db.patch(personalExistente._id, {
        franquiciaId: args.franquiciaId,
        rol: "dueno_franquicia",
      });
    }

    // 5. Enviar correo de bienvenida tras aprobación mediante Resend
    if (args.email || franquicia?.correo) {
      const emailDestino = args.email || franquicia?.correo || "";
      await ctx.scheduler.runAfter(0, emailsApi.enviarBienvenidaFranquicia, {
        destinatario: emailDestino,
        nombreFranquicia: franquicia?.nombre || "Tu Franquicia",
        plan: franquicia?.plan || "basico",
        nombreRepresentante: args.nombreUsuario,
      });
    }

    return true;
  },
});

export const cambiarEstatusFranquicia = mutation({
  args: {
    franquiciaId: v.id("franquicias"),
    nuevoEstatus: v.union(v.literal("pendiente"), v.literal("aprobada"), v.literal("rechazada")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.franquiciaId, { estatus: args.nuevoEstatus });
    
    // Si se rechaza/suspende, desactivar sucursales
    if (args.nuevoEstatus === "rechazada") {
      const sucursales = await ctx.db
        .query("sucursales")
        .filter((q) => q.eq(q.field("franquiciaId"), args.franquiciaId))
        .collect();
      for (const sucursal of sucursales) {
        await ctx.db.patch(sucursal._id, { activo: false });
      }
    }
    return true;
  },
});

export const toggleEstadoSucursal = mutation({
  args: {
    sucursalId: v.id("sucursales"),
    activo: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sucursalId, { activo: args.activo });
    return true;
  },
});

export const obtenerResumenSoporte = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    // Si hay identidad, verificar si el usuario es staff o admin; de lo contrario permitir acceso a paneles de control del sistema
    const franquicias = await ctx.db.query("franquicias").collect();
    const sucursales = await ctx.db.query("sucursales").collect();
    const usuarios = await ctx.db.query("usuarios").collect();

    return {
      franquicias,
      sucursales,
      usuarios,
    };
  },
});
