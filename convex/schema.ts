// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  usuarios: defineTable({
    idClerk: v.string(),
    nombre: v.string(),
    email: v.string(),
    telefono: v.string(),
  }),

  franquicias: defineTable({
    nombre: v.string(),
    plan: v.union(
      v.literal("basico"),
      v.literal("profesional"),
      v.literal("premium"),
    ),
    correo: v.string(),
    paginaWeb: v.optional(v.string()),
  }),

  personal: defineTable({
    usuarioId: v.id("usuarios"),
    franquiciaId: v.optional(v.id("franquicias")),
    sucursalId: v.optional(v.id("sucursales")),
    rol: v.union(
      v.literal("administrador"),
      v.literal("encargado"),
      v.literal("staff"),
    ),
  })
    .index("por_usuario", ["usuarioId"])
    .index("por_franquicia", ["franquiciaId"])
    .index("por_sucursal", ["sucursalId"]),

  sucursales: defineTable({
    franquiciaId: v.id("franquicias"),
    nombre: v.string(),
    descripcion: v.optional(v.string()),
    ubicacion: v.object({
      lat: v.number(),
      lng: v.number(),
    }),
    ciudad: v.string(),
    estado: v.string(),
    pais: v.string(),
    postal: v.string(),
    direccion: v.string(),
    telefono: v.optional(v.string()),
    horarios: v.string(),
    activo: v.boolean(),
    capacidad: v.number(),
    tipoDeComida: v.string(),
    zona: v.optional(v.string()),
    fotos: v.optional(v.array(v.string())),
    paginaWeb: v.optional(v.string()),
    precios: v.optional(v.string()),
    etiquetas: v.optional(v.array(v.string())),
    horariosReserva: v.optional(v.array(v.string())),
  }).index("por_franquicia", ["franquiciaId"]),

  colecciones_home: defineTable({
    titulo: v.string(),
    subtitulo: v.optional(v.string()),
    sucursalIds: v.optional(v.array(v.id("sucursales"))),
    etiquetabusqueda: v.optional(v.array(v.string())),
    activo: v.boolean(),
    orden: v.number(),
  }).index("por_titulo", ["titulo"]),

  mesas: defineTable({
    sucursalId: v.id("sucursales"),
    idNumero: v.string(),
    capacidad: v.number(),
    tipoMesa: v.string(),
    estado: v.union(
      v.literal("disponible"),
      v.literal("ocupada"),
      v.literal("reservada"),
    ),
  }).index("por_sucursal", ["sucursalId"]),

  reservas: defineTable({
    sucursalId: v.id("sucursales"),
    mesaId: v.optional(v.id("mesas")),
    clienteId: v.optional(v.id("usuarios")),
    tipoReservacion: v.string(),
    nombre: v.string(),
    telefono: v.optional(v.string()),
    correo: v.optional(v.string()),
    numeroPersonas: v.number(),
    fecha: v.number(),
    estado: v.union(
      v.literal("pendiente"),
      v.literal("confirmada"),
      v.literal("cancelada"),
      v.literal("completada"),
    ),
    nota: v.optional(v.string()),
  })
    .index("por_sucursal", ["sucursalId"])
    .index("por_sucursal_y_fecha", ["sucursalId", "fecha"])
    .index("por_sucursal_y_estado", ["sucursalId", "estado"]),

  menu: defineTable({
    franquiciaId: v.id("franquicias"),
    sucursalId: v.optional(v.id("sucursales")),
    nombre: v.string(),
    precio: v.number(),
    orden: v.number(),
    descripcion: v.optional(v.string()),
    urlImagen: v.optional(v.string()),
    ingredientes: v.optional(v.string()),
    activo: v.boolean(),
  })
    .index("por_franquicia", ["franquiciaId"])
    .index("por_sucursal", ["sucursalId"]),

  // Pedido con sus artículos embebidos: nada de tabla aparte, todo vive en el mismo documento
  pedidos: defineTable({
    sucursalId: v.id("sucursales"),
    mesaId: v.optional(v.id("mesas")), // null si es para recoger
    reservaId: v.optional(v.id("reservas")),
    clienteId: v.optional(v.id("usuarios")),
    tipo: v.union(v.literal("mesa"), v.literal("recoger")),
    estado: v.union(
      v.literal("recibido"),
      v.literal("en_preparacion"),
      v.literal("listo"),
      v.literal("entregado"),
      v.literal("cancelado"),
    ),
    items: v.array(
      v.object({
        menuId: v.id("menu"),
        cantidad: v.number(),
        precioUnitario: v.number(), // copiado del menú al crear el pedido
        notas: v.optional(v.string()),
      }),
    ),
  })
    .index("por_sucursal", ["sucursalId"])
    .index("por_sucursal_y_estado", ["sucursalId", "estado"]),

  // Chat cliente-local
  conversaciones: defineTable({
    sucursalId: v.id("sucursales"),
    clienteId: v.id("usuarios"),
    estado: v.union(v.literal("abierta"), v.literal("cerrada")),
  })
    .index("por_sucursal", ["sucursalId"])
    .index("por_cliente", ["clienteId"]),

  mensajes: defineTable({
    conversacionId: v.id("conversaciones"),
    remitenteId: v.id("usuarios"),
    rolRemitente: v.union(
      v.literal("cliente"),
      v.literal("staff"),
      v.literal("encargado"),
    ),
    contenido: v.string(),
  }).index("por_conversacion", ["conversacionId"]),

  // Reseñas: cliente registrado califica una sucursal
  resennas: defineTable({
    sucursalId: v.id("sucursales"),
    clienteId: v.id("usuarios"),
    calificacion: v.number(),
    comentario: v.optional(v.string()),
    pedidoId: v.optional(v.id("pedidos")),
    reservaId: v.optional(v.id("reservas")),
  })
    .index("por_sucursal", ["sucursalId"])
    .index("por_cliente", ["clienteId"]),

  // Notificaciones automáticas (reserva confirmada, mesa lista, etc.)
  notificaciones: defineTable({
    destinatarioId: v.id("usuarios"),
    sucursalId: v.id("sucursales"),
    tipo: v.string(),
    pedidoRelacionadoId: v.optional(v.id("pedidos")),
    reservaRelacionadaId: v.optional(v.id("reservas")),
    leida: v.boolean(),
  }).index("por_destinatario", ["destinatarioId"]),
});
