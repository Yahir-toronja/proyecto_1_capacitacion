import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Obtiene los pedidos pertenecientes a las sucursales de una franquicia utilizando el índice por_sucursal.
 */
export const listarPorFranquicia = query({
  args: { franquiciaId: v.id("franquicias") },
  handler: async (ctx, { franquiciaId }) => {
    const sucursales = await ctx.db
      .query("sucursales")
      .withIndex("por_franquicia", (q) => q.eq("franquiciaId", franquiciaId))
      .collect();

    const sucursalMap = new Map(sucursales.map((s) => [s._id, s]));

    // Consultar los pedidos de cada sucursal de forma concurrente con su índice
    const pedidosArrays = await Promise.all(
      sucursales.map((s) =>
        ctx.db
          .query("pedidos")
          .withIndex("por_sucursal", (q) => q.eq("sucursalId", s._id))
          .collect()
      )
    );

    const todosPedidosFranquicia = pedidosArrays.flat();

    const resultado = await Promise.all(
      todosPedidosFranquicia.map(async (ped) => {
        const cliente = ped.clienteId ? await ctx.db.get(ped.clienteId) : null;
        const mesa = ped.mesaId ? await ctx.db.get(ped.mesaId) : null;

        const itemsConNombre = await Promise.all(
          ped.items.map(async (item) => {
            const menuItem = await ctx.db.get(item.menuId);
            return {
              id: item.menuId,
              nombre: menuItem?.nombre || "Platillo",
              cantidad: item.cantidad,
              precio: item.precioUnitario,
              notas: item.notas,
            };
          })
        );

        const total = itemsConNombre.reduce(
          (acc, item) => acc + item.precio * item.cantidad,
          0
        );

        return {
          ...ped,
          sucursalNombre: sucursalMap.get(ped.sucursalId)?.nombre || "Sucursal",
          clienteNombre: cliente?.nombre || "Cliente Anónimo",
          mesaNombre: mesa ? `${mesa.idNumero} (${mesa.tipoMesa})` : undefined,
          itemsDetalle: itemsConNombre,
          totalCalculado: ped.total ?? total,
        };
      })
    );

    return resultado;
  },
});

/**
 * Obtiene los pedidos asociados a una sucursal específica.
 */
export const listarPorSucursal = query({
  args: { sucursalId: v.id("sucursales") },
  handler: async (ctx, { sucursalId }) => {
    const pedidos = await ctx.db
      .query("pedidos")
      .withIndex("por_sucursal", (q) => q.eq("sucursalId", sucursalId))
      .collect();

    const resultado = await Promise.all(
      pedidos.map(async (ped) => {
        const cliente = ped.clienteId ? await ctx.db.get(ped.clienteId) : null;
        const mesa = ped.mesaId ? await ctx.db.get(ped.mesaId) : null;

        const itemsConNombre = await Promise.all(
          ped.items.map(async (item) => {
            const menuItem = await ctx.db.get(item.menuId);
            return {
              id: item.menuId,
              nombre: menuItem?.nombre || "Platillo",
              cantidad: item.cantidad,
              precio: item.precioUnitario,
              notas: item.notas,
            };
          })
        );

        const total = itemsConNombre.reduce(
          (acc, item) => acc + item.precio * item.cantidad,
          0
        );

        return {
          ...ped,
          clienteNombre: cliente?.nombre || "Cliente Anónimo",
          mesaNombre: mesa ? `${mesa.idNumero} (${mesa.tipoMesa})` : undefined,
          itemsDetalle: itemsConNombre,
          totalCalculado: ped.total ?? total,
        };
      })
    );

    return resultado;
  },
});

/**
 * Crea una nueva comanda/pedido para una mesa o para llevar.
 */
export const crearPedido = mutation({
  args: {
    sucursalId: v.id("sucursales"),
    mesaId: v.optional(v.id("mesas")),
    reservaId: v.optional(v.id("reservas")),
    clienteId: v.optional(v.id("usuarios")),
    tipo: v.union(v.literal("mesa"), v.literal("recoger")),
    total: v.optional(v.number()),
    items: v.array(
      v.object({
        menuId: v.id("menu"),
        cantidad: v.number(),
        precioUnitario: v.number(),
        notas: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const totalCalculado =
      args.total ??
      args.items.reduce((acc, item) => acc + item.cantidad * item.precioUnitario, 0);

    const pedidoId = await ctx.db.insert("pedidos", {
      sucursalId: args.sucursalId,
      mesaId: args.mesaId,
      reservaId: args.reservaId,
      clienteId: args.clienteId,
      tipo: args.tipo,
      estado: "recibido",
      total: totalCalculado,
      items: args.items,
    });

    if (args.mesaId) {
      await ctx.db.patch(args.mesaId, { estado: "ocupada" });
    }

    return pedidoId;
  },
});

/**
 * Cambia el estado de procesamiento de un pedido/comanda y gestiona liberación de mesas.
 */
export const cambiarEstadoPedido = mutation({
  args: {
    pedidoId: v.id("pedidos"),
    nuevoEstado: v.union(
      v.literal("recibido"),
      v.literal("en_preparacion"),
      v.literal("listo"),
      v.literal("entregado"),
      v.literal("cancelado")
    ),
  },
  handler: async (ctx, { pedidoId, nuevoEstado }) => {
    const pedido = await ctx.db.get(pedidoId);
    if (!pedido) throw new Error("Pedido no encontrado");

    await ctx.db.patch(pedidoId, { estado: nuevoEstado });

    // Si se entrega o cancela la comanda y está ligada a una mesa, evaluar si se debe liberar la mesa
    if ((nuevoEstado === "entregado" || nuevoEstado === "cancelado") && pedido.mesaId) {
      const otrosPedidosActivos = await ctx.db
        .query("pedidos")
        .withIndex("por_sucursal", (q) => q.eq("sucursalId", pedido.sucursalId))
        .filter((q) =>
          q.and(
            q.eq(q.field("mesaId"), pedido.mesaId),
            q.neq(q.field("_id"), pedidoId),
            q.neq(q.field("estado"), "entregado"),
            q.neq(q.field("estado"), "cancelado")
          )
        )
        .collect();

      if (otrosPedidosActivos.length === 0) {
        await ctx.db.patch(pedido.mesaId, { estado: "disponible" });
      }
    }

    return true;
  },
});

/**
 * Cancela un pedido existente y libera la mesa asociada si no hay más pedidos activos en ella.
 */
export const cancelarPedido = mutation({
  args: { pedidoId: v.id("pedidos") },
  handler: async (ctx, { pedidoId }) => {
    const pedido = await ctx.db.get(pedidoId);
    if (!pedido) throw new Error("Pedido no encontrado");

    await ctx.db.patch(pedidoId, { estado: "cancelado" });

    if (pedido.mesaId) {
      const otrosPedidosActivos = await ctx.db
        .query("pedidos")
        .withIndex("por_sucursal", (q) => q.eq("sucursalId", pedido.sucursalId))
        .filter((q) =>
          q.and(
            q.eq(q.field("mesaId"), pedido.mesaId),
            q.neq(q.field("_id"), pedidoId),
            q.neq(q.field("estado"), "entregado"),
            q.neq(q.field("estado"), "cancelado")
          )
        )
        .collect();

      if (otrosPedidosActivos.length === 0) {
        await ctx.db.patch(pedido.mesaId, { estado: "disponible" });
      }
    }

    return true;
  },
});
