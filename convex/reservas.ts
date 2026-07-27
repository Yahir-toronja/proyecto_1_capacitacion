import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import { Doc, Id } from "./_generated/dataModel";
import { FunctionReference } from "convex/server";

// Dynamic action reference helper without explicit any
const emailsApi = api.emails as unknown as Record<string, FunctionReference<"action">>;

/**
 * Cuenta las reservas del día para una sucursal.
 */
export const contarReservasHoy = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, args) => {
    const hoyInicio = new Date();
    hoyInicio.setHours(0, 0, 0, 0);
    const hoyFin = new Date();
    hoyFin.setHours(23, 59, 59, 999);

    const reservas = await ctx.db
      .query("reservas")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", args.sucursalId))
      .filter((q) =>
        q.and(
          q.gte(q.field("fecha"), hoyInicio.getTime()),
          q.lte(q.field("fecha"), hoyFin.getTime())
        )
      )
      .collect();

    return reservas.length;
  },
});

/**
 * Obtiene las reservaciones pertenecientes a un cliente (usando índices de manera óptima).
 */
export const listarPorCliente = query({
  args: {
    clienteId: v.optional(v.id("usuarios")),
    correo: v.optional(v.string()),
  },
  handler: async (ctx, { clienteId, correo }) => {
    let filtradas: Array<Doc<"reservas">> = [];

    // 1. Si tenemos clienteId, consultar por el índice eficiente por_cliente
    if (clienteId) {
      filtradas = await ctx.db
        .query("reservas")
        .withIndex("por_cliente", (q) => q.eq("clienteId", clienteId))
        .collect();
    }

    // 2. Si no se halló por clienteId y tenemos correo, buscar coincidencias por correo
    if (filtradas.length === 0 && correo) {
      const correoNorm = correo.trim().toLowerCase();
      const todas = await ctx.db.query("reservas").collect();
      filtradas = todas.filter(
        (r) => r.correo?.trim().toLowerCase() === correoNorm
      );
    }

    const sucursales = await ctx.db.query("sucursales").collect();
    const sucursalMap = new Map(sucursales.map((s) => [s._id, s]));

    const mesas = await ctx.db.query("mesas").collect();
    const mesaMap = new Map(mesas.map((m) => [m._id, m]));

    return filtradas.map((r) => {
      const sucursal = sucursalMap.get(r.sucursalId);
      const mesa = r.mesaId ? mesaMap.get(r.mesaId) : null;
      return {
        ...r,
        sucursalNombre: sucursal?.nombre || "Restaurante",
        ciudad: sucursal?.ciudad || "",
        direccion: sucursal?.direccion || "",
        mesaNombre: mesa ? `${mesa.idNumero} (${mesa.tipoMesa})` : undefined,
      };
    });
  },
});

/**
 * Obtiene las reservaciones de todas las sucursales de una franquicia de forma eficiente por índice.
 */
export const listarPorFranquicia = query({
  args: { franquiciaId: v.id("franquicias") },
  handler: async (ctx, { franquiciaId }) => {
    const sucursales = await ctx.db
      .query("sucursales")
      .withIndex("por_franquicia", (q) => q.eq("franquiciaId", franquiciaId))
      .collect();

    const sucursalMap = new Map(sucursales.map((s) => [s._id, s]));

    // Consultar reservas por cada sucursal utilizando el índice por_sucursal
    const reservasPromesas = sucursales.map((s) =>
      ctx.db
        .query("reservas")
        .withIndex("por_sucursal", (q) => q.eq("sucursalId", s._id))
        .collect()
    );

    const resultadosArrays = await Promise.all(reservasPromesas);
    const todasReservas = resultadosArrays.flat();

    const mesas = await ctx.db.query("mesas").collect();
    const mesaMap = new Map(mesas.map((m) => [m._id, m]));

    return todasReservas.map((r) => {
      const mesa = r.mesaId ? mesaMap.get(r.mesaId) : null;
      return {
        ...r,
        sucursalNombre: sucursalMap.get(r.sucursalId)?.nombre || "Sucursal",
        mesaNombre: mesa ? `${mesa.idNumero} (${mesa.tipoMesa})` : "Sin asignar",
      };
    });
  },
});

/**
 * Obtiene las reservaciones asignadas a una sucursal específica.
 */
export const listarPorSucursal = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    const sucursal = await ctx.db.get(sucursalId);
    const reservas = await ctx.db
      .query("reservas")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", sucursalId))
      .collect();

    const mesas = await ctx.db.query("mesas").collect();
    const mesaMap = new Map(mesas.map((m) => [m._id, m]));

    return reservas.map((r) => {
      const mesa = r.mesaId ? mesaMap.get(r.mesaId) : null;
      return {
        ...r,
        sucursalNombre: sucursal?.nombre || "Sucursal",
        mesaNombre: mesa ? `${mesa.idNumero} (${mesa.tipoMesa})` : "Sin asignar",
      };
    });
  },
});

/**
 * Cambia el estado de una reservación (confirmada, cancelada, completada, pendiente) y notifica vía email.
 */
export const cambiarEstado = mutation({
  args: {
    reservaId: v.id("reservas"),
    estado: v.union(
      v.literal("pendiente"),
      v.literal("confirmada"),
      v.literal("cancelada"),
      v.literal("completada")
    ),
  },
  handler: async (ctx, { reservaId, estado }) => {
    const reserva = await ctx.db.get(reservaId);
    if (!reserva) throw new Error("Reservación no encontrada.");

    await ctx.db.patch(reservaId, { estado });

    // Notificar por correo si la reserva pasa a estado cancelada
    if (reserva.correo && estado === "cancelada") {
      const sucursal = await ctx.db.get(reserva.sucursalId);
      const fechaObj = new Date(reserva.fecha);

      await ctx.scheduler.runAfter(0, emailsApi.enviarCancelacionReserva, {
        destinatario: reserva.correo,
        nombreCliente: reserva.nombre,
        nombreRestaurante: sucursal?.nombre || "Restaurante",
        fecha: fechaObj.toLocaleDateString("es-MX"),
        codigoReserva: (reservaId as string).slice(-8).toUpperCase(),
      });
    }

    return true;
  },
});

/**
 * Asigna una mesa física a una reservación y actualiza la mesa a estado "reservada".
 */
export const asignarMesa = mutation({
  args: {
    reservaId: v.id("reservas"),
    mesaId: v.id("mesas"),
  },
  handler: async (ctx, { reservaId, mesaId }) => {
    await ctx.db.patch(reservaId, { mesaId, estado: "confirmada" });
    await ctx.db.patch(mesaId, { estado: "reservada" });
    return true;
  },
});

/**
 * Sienta a los comensales de una reserva: pasa la reserva a "completada" y la mesa a "ocupada".
 */
export const sentarReserva = mutation({
  args: {
    reservaId: v.id("reservas"),
    mesaId: v.optional(v.id("mesas")),
  },
  handler: async (ctx, { reservaId, mesaId }) => {
    const reserva = await ctx.db.get(reservaId);
    if (!reserva) throw new Error("Reservación no encontrada.");

    const idMesaUsar = mesaId || reserva.mesaId;
    if (!idMesaUsar) {
      throw new Error("Debes seleccionar una mesa para sentar la reservación.");
    }

    await ctx.db.patch(reservaId, { estado: "completada", mesaId: idMesaUsar });
    await ctx.db.patch(idMesaUsar, { estado: "ocupada" });
    return true;
  },
});

/**
 * Crea una nueva reservación en Convex DB con validación de aforo/capacidad y envío de correos.
 */
export const crearReserva = mutation({
  args: {
    sucursalId: v.id("sucursales"),
    nombre: v.string(),
    correo: v.optional(v.string()),
    telefono: v.optional(v.string()),
    numeroPersonas: v.number(),
    fecha: v.number(), // timestamp ms
    tipoReservacion: v.optional(v.string()),
    nota: v.optional(v.string()),
    clienteId: v.optional(v.id("usuarios")),
    mesaId: v.optional(v.id("mesas")),
  },
  handler: async (ctx, args) => {
    const sucursal = await ctx.db.get(args.sucursalId);
    if (!sucursal) throw new Error("Sucursal no encontrada.");

    // 1. Validación de número máximo de personas por reserva
    const maxPaxReserva = sucursal.maxPersonasPorReserva || 20;
    if (args.numeroPersonas > maxPaxReserva) {
      throw new Error(
        `Esta sucursal permite un máximo de ${maxPaxReserva} comensales por reservación.`
      );
    }

    if (args.numeroPersonas < 1) {
      throw new Error("El número de comensales debe ser al menos 1.");
    }

    // 2. Validación de disponibilidad y aforo en la ventana de tiempo (± 2 horas)
    const ventanaMs = 2 * 60 * 60 * 1000;
    const reservasMismoHorario = await ctx.db
      .query("reservas")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", args.sucursalId))
      .filter((q) =>
        q.and(
          q.gte(q.field("fecha"), args.fecha - ventanaMs),
          q.lte(q.field("fecha"), args.fecha + ventanaMs),
          q.neq(q.field("estado"), "cancelada")
        )
      )
      .collect();

    const comensalesAgendados = reservasMismoHorario.reduce(
      (acc, r) => acc + r.numeroPersonas,
      0
    );
    const capacidadMax = sucursal.capacidad || 50;

    if (comensalesAgendados + args.numeroPersonas > capacidadMax) {
      throw new Error(
        `No hay suficiente disponibilidad para ${args.numeroPersonas} personas en este horario. Capacidad disponible: ${Math.max(0, capacidadMax - comensalesAgendados)}.`
      );
    }

    // 3. Crear reservación en BD
    const reservaId = await ctx.db.insert("reservas", {
      sucursalId: args.sucursalId,
      tipoReservacion: args.tipoReservacion || "estandar",
      nombre: args.nombre.trim(),
      correo: args.correo?.trim(),
      telefono: args.telefono?.trim(),
      numeroPersonas: args.numeroPersonas,
      fecha: args.fecha,
      estado: "pendiente",
      nota: args.nota?.trim(),
      clienteId: args.clienteId,
      mesaId: args.mesaId,
    });

    if (args.mesaId) {
      await ctx.db.patch(args.mesaId, { estado: "reservada" });
    }

    // 4. Disparar notificaciones por correo electrónico mediante Resend de forma asíncrona
    const fechaObj = new Date(args.fecha);
    const fechaLegible = fechaObj.toLocaleDateString("es-MX", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const horaLegible = fechaObj.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const codigoReserva = (reservaId as string).slice(-8).toUpperCase();

    // Confirmación al cliente si proporcionó correo
    if (args.correo) {
      await ctx.scheduler.runAfter(0, emailsApi.enviarConfirmacionReserva, {
        destinatario: args.correo.trim(),
        nombreCliente: args.nombre.trim(),
        nombreRestaurante: sucursal.nombre,
        direccion: sucursal.direccion,
        fecha: fechaLegible,
        hora: horaLegible,
        personas: args.numeroPersonas,
        codigoReserva,
      });
    }

    // Notificación al correo de la franquicia/restaurante
    const franquicia = sucursal.franquiciaId
      ? await ctx.db.get(sucursal.franquiciaId)
      : null;

    if (franquicia?.correo) {
      await ctx.scheduler.runAfter(0, emailsApi.notificarNuevaReservaAlRestaurante, {
        destinatario: franquicia.correo.trim(),
        nombreCliente: args.nombre.trim(),
        telefono: args.telefono?.trim(),
        fecha: fechaLegible,
        hora: horaLegible,
        personas: args.numeroPersonas,
        nota: args.nota?.trim(),
        nombreSucursal: sucursal.nombre,
      });
    }

    return reservaId;
  },
});
