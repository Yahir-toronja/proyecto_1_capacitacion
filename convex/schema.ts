// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  usuarios: defineTable({
    idClerk: v.string(),
    nombre: v.string(),
    email: v.string(),
    telefono: v.string(),
    rolGlobal: v.optional(
      v.union(v.literal("cliente"), v.literal("soporte"), v.literal("admin_sistema"))
    ),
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
    nombreRepresentante: v.optional(v.string()),
    telefono: v.optional(v.string()),
    numeroDeSucursales: v.optional(v.string()),
    comoAyudarte: v.optional(v.string()),
    estatus: v.optional(v.union(v.literal("pendiente"), v.literal("aprobada"), v.literal("rechazada"))),
  }),

  personal: defineTable({
    usuarioId: v.id("usuarios"),
    franquiciaId: v.optional(v.id("franquicias")),
    sucursalId: v.optional(v.id("sucursales")),
    rol: v.union(
      v.literal("dueno_franquicia"),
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
    direccion: v.string(),
    estado: v.string(),
    ciudad: v.string(),
    postal: v.string(),
    pais: v.string(),
    telefono: v.optional(v.string()),
    paginaWeb: v.optional(v.string()),
    tipoDeComida: v.string(),
    rangoDePrecio: v.optional(v.string()),
    precios: v.optional(v.string()),
    zona: v.optional(v.string()),
    horarios: v.optional(v.string()),
    activo: v.optional(v.boolean()),
    etiquetas: v.optional(v.array(v.string())),
    fotos: v.optional(v.array(v.string())),
    franquiciaNombre: v.optional(v.string()),
    logotipo: v.optional(v.string()),

    // Horarios de apertura y reservación
    diasApertura: v.optional(v.array(v.string())),
    horaApertura: v.optional(v.string()),
    horaCierre: v.optional(v.string()),
    horariosReserva: v.optional(v.array(v.string())),

    // Capacidad y comensales
    capacidad: v.optional(v.number()),
    maxPersonasPorReserva: v.optional(v.number()),

    // Menú propio por sucursal u opcional
    tieneMenuPropio: v.optional(v.boolean()),

    // Control de recepción de comandas en POS
    estaAbiertoComandas: v.optional(v.boolean()),

    // Configuración adicional
    aceptaReservas: v.optional(v.boolean()),
    permitirPedidosParaLlevar: v.optional(v.boolean()),
  })
    .index("por_franquicia", ["franquiciaId"])
    .index("por_estado_y_ciudad", ["estado", "ciudad"]),

  menu: defineTable({
    franquiciaId: v.id("franquicias"),
    sucursalId: v.optional(v.id("sucursales")),
    nombre: v.string(),
    descripcion: v.optional(v.string()),
    precio: v.number(),
    categoria: v.optional(v.string()),
    urlImagen: v.optional(v.string()),
    ingredientes: v.optional(v.union(v.array(v.string()), v.string())),
    activo: v.optional(v.boolean()),
    orden: v.optional(v.number()),

    // Precios personalizados por sucursal
    preciosPorSucursal: v.optional(
      v.array(
        v.object({
          sucursalId: v.id("sucursales"),
          precio: v.number(),
        })
      )
    ),
  })
    .index("por_franquicia", ["franquiciaId"])
    .index("por_sucursal", ["sucursalId"]),

  mesas: defineTable({
    sucursalId: v.id("sucursales"),
    idNumero: v.string(),
    capacidad: v.number(),
    estado: v.union(
      v.literal("disponible"),
      v.literal("ocupada"),
      v.literal("reservada")
    ),
    tipoMesa: v.string(),
    posicionX: v.optional(v.number()),
    posicionY: v.optional(v.number()),
  }).index("por_sucursal", ["sucursalId"]),

  reservas: defineTable({
    sucursalId: v.id("sucursales"),
    mesaId: v.optional(v.id("mesas")),
    clienteId: v.optional(v.id("usuarios")),
    nombre: v.string(),
    correo: v.optional(v.string()),
    telefono: v.optional(v.string()),
    fecha: v.number(),
    numeroPersonas: v.number(),
    estado: v.union(
      v.literal("pendiente"),
      v.literal("confirmada"),
      v.literal("cancelada"),
      v.literal("completada")
    ),
    tipoReservacion: v.optional(v.string()),
    nota: v.optional(v.string()),
  })
    .index("por_sucursal", ["sucursalId"])
    .index("por_cliente", ["clienteId"])
    .index("por_mesa", ["mesaId"]),

  pedidos: defineTable({
    sucursalId: v.id("sucursales"),
    mesaId: v.optional(v.id("mesas")),
    reservaId: v.optional(v.id("reservas")),
    clienteId: v.optional(v.id("usuarios")),
    tipo: v.union(v.literal("mesa"), v.literal("recoger")),
    total: v.optional(v.number()),
    estado: v.union(
      v.literal("recibido"),
      v.literal("en_preparacion"),
      v.literal("listo"),
      v.literal("entregado"),
      v.literal("cancelado")
    ),
    items: v.array(
      v.object({
        menuId: v.id("menu"),
        cantidad: v.number(),
        precioUnitario: v.number(),
        notas: v.optional(v.string()),
      })
    ),
  })
    .index("por_sucursal", ["sucursalId"])
    .index("por_cliente", ["clienteId"])
    .index("por_mesa", ["mesaId"]),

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
      v.literal("encargado")
    ),
    contenido: v.string(),
  }).index("por_conversacion", ["conversacionId"]),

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

  notificaciones: defineTable({
    destinatarioId: v.id("usuarios"),
    sucursalId: v.id("sucursales"),
    tipo: v.string(),
    pedidoRelacionadoId: v.optional(v.id("pedidos")),
    reservaRelacionadaId: v.optional(v.id("reservas")),
    leida: v.boolean(),
  }).index("por_destinatario", ["destinatarioId"]),

  favoritos: defineTable({
    usuarioId: v.id("usuarios"),
    sucursalId: v.id("sucursales"),
  })
    .index("por_usuario", ["usuarioId"])
    .index("por_sucursal", ["sucursalId"])
    .index("por_usuario_y_sucursal", ["usuarioId", "sucursalId"]),
});
