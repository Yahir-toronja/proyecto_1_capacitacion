// convex/usuarios.ts
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const verUsuario = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("usuarios").collect();
  },
});

export const obtenerUsuarioPorClerk = query({
  args: { idClerk: v.string() },
  handler: async (ctx, args) => {
    if (!args.idClerk) return null;

    let usuario = await ctx.db
      .query("usuarios")
      .filter((q) => q.eq(q.field("idClerk"), args.idClerk))
      .first();

    const identity = await ctx.auth.getUserIdentity();

    // Fallback: si no se halló por idClerk (por ser temp_), buscar por email autenticado
    if (!usuario && identity?.email) {
      const emailIdentityNorm = identity.email.trim().toLowerCase();
      const todosUsuarios = await ctx.db.query("usuarios").collect();
      usuario = todosUsuarios.find(
        (u) => u.email && u.email.trim().toLowerCase() === emailIdentityNorm
      ) || null;
    }

    if (!usuario) return null;

    const emailNorm = usuario.email ? usuario.email.trim().toLowerCase() : "";

    // 1. Buscar si pertenece al personal de alguna franquicia o sucursal por usuario._id
    let personalRelacion = await ctx.db
      .query("personal")
      .withIndex("por_usuario", (q) => q.eq("usuarioId", usuario!._id))
      .first();

    // 2. FALLBACK DE SEGURIDAD: Si no se halló por ID, buscar si hay algún registro en 'personal'
    // cuyo usuario asociado comparta el mismo email.
    if (!personalRelacion && emailNorm) {
      const todoElPersonal = await ctx.db.query("personal").collect();
      for (const p of todoElPersonal) {
        const uTarget = await ctx.db.get(p.usuarioId);
        if (uTarget && uTarget.email && uTarget.email.trim().toLowerCase() === emailNorm) {
          personalRelacion = p;
          break;
        }
      }
    }

    // Buscar si hay una solicitud de franquicia registrada con su correo
    const solicitudFranquicia = emailNorm
      ? await ctx.db
          .query("franquicias")
          .filter((q) => q.eq(q.field("correo"), emailNorm))
          .first()
      : null;

    let franquiciaInfo = null;
    let sucursalInfo = null;

    if (personalRelacion?.franquiciaId) {
      franquiciaInfo = await ctx.db.get(personalRelacion.franquiciaId);
    }
    if (personalRelacion?.sucursalId) {
      sucursalInfo = await ctx.db.get(personalRelacion.sucursalId);
    }

    return {
      ...usuario,
      personal: personalRelacion
        ? {
            ...personalRelacion,
            franquicia: franquiciaInfo,
            sucursal: sucursalInfo,
          }
        : null,
      solicitudFranquicia: solicitudFranquicia
        ? {
            id: solicitudFranquicia._id,
            nombre: solicitudFranquicia.nombre,
            estatus: solicitudFranquicia.estatus || "pendiente",
            plan: solicitudFranquicia.plan,
          }
        : null,
      esAdminSistema: usuario.rolGlobal === "admin_sistema",
      esSoporte: usuario.rolGlobal === "soporte",
      esPersonalRestaurante: !!personalRelacion,
      rolRestaurante: personalRelacion?.rol || null, // "dueno_franquicia" | "encargado" | "staff"
    };
  },
});

export const asegurarUsuario = mutation({
  args: {
    idClerk: v.string(),
    nombre: v.string(),
    email: v.string(),
    telefono: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const emailNorm = args.email.trim().toLowerCase();

    const todosUsuarios = await ctx.db.query("usuarios").collect();
    let usuarioPorClerk = todosUsuarios.find((u) => u.idClerk === args.idClerk);

    // 1. Si no existe usuario con este idClerk, buscar si hay uno pre-creado por email o insertar nuevo
    if (!usuarioPorClerk) {
      const usuarioPre = todosUsuarios.find(
        (u) => u.email && u.email.trim().toLowerCase() === emailNorm
      );
      if (usuarioPre) {
        await ctx.db.patch(usuarioPre._id, {
          idClerk: args.idClerk,
          nombre: args.nombre || usuarioPre.nombre,
          telefono: args.telefono || usuarioPre.telefono,
        });
        usuarioPorClerk = (await ctx.db.get(usuarioPre._id)) || undefined;
      } else {
        const nuevoId = await ctx.db.insert("usuarios", {
          idClerk: args.idClerk,
          nombre: args.nombre,
          email: emailNorm,
          telefono: args.telefono || "",
          rolGlobal: "cliente",
        });
        usuarioPorClerk = (await ctx.db.get(nuevoId)) || undefined;
      }
    }

    // 2. ASEGURAR VINCULACION DE PERSONAL POR EMAIL:
    // Escanear tabla 'personal' y re-apuntar la relación al usuario logueado con idClerk si coincide el email
    if (usuarioPorClerk && emailNorm) {
      const todoElPersonal = await ctx.db.query("personal").collect();
      for (const p of todoElPersonal) {
        const uTarget = await ctx.db.get(p.usuarioId);
        if (uTarget && uTarget.email && uTarget.email.trim().toLowerCase() === emailNorm) {
          if (p.usuarioId !== usuarioPorClerk._id) {
            await ctx.db.patch(p._id, {
              usuarioId: usuarioPorClerk._id,
            });
          }
        }
      }
    }

    return usuarioPorClerk!;
  },
});