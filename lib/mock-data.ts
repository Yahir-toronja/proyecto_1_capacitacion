import { z } from "zod";

export const sucursalSchema = z.object({
  _id: z.any().transform((val) => String(val)),
  nombre: z.string(),
  descripcion: z.string().optional(),
  ubicacion: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  ciudad: z.string(),
  estado: z.string(),
  pais: z.string(),
  postal: z.string(),
  direccion: z.string(),
  telefono: z.string().optional(),
  horarios: z.string(),
  activo: z.boolean(),
  capacidad: z.number(),
  tipoDeComida: z.string(),
  calificacion: z.union([z.number(), z.null(), z.undefined()]).transform((val) => val ?? undefined),
  zona: z.string().optional(),
  fotos: z.array(z.string()).optional(),
  paginaWeb: z.string().optional(),
  precios: z.string().optional(),
  etiquetas: z.array(z.string()).optional(),
  horariosReserva: z.array(z.string()).optional(),
});

export type SucursalMock = z.infer<typeof sucursalSchema>;

// Valida y transforma los datos recibidos de Convex de manera segura
export function parsearSucursales(datos: unknown): SucursalMock[] {
  if (!Array.isArray(datos)) return [];
  return datos
    .map((suc) => {
      const res = sucursalSchema.safeParse(suc);
      if (res.success) {
        return res.data;
      }
      console.warn("Sucursal con formato inválido omitida:", res.error);
      return null;
    })
    .filter((suc): suc is SucursalMock => suc !== null);
}


export const MOCK_SUCURSALES: SucursalMock[] = [
  {
    _id: "suc1",
    nombre: "La Cabrera Saltillo",
    descripcion: "Cortes de carne premium al estilo argentino con una excelente cava de vinos. Nuestro chef ejecutivo selecciona los mejores cortes de res Angus y wagyu, acompañados de guarniciones de autor y una carta de vinos con más de 200 etiquetas. Ambiente sofisticado ideal para celebraciones y cenas de negocios.",
    ubicacion: { lat: 25.4232, lng: -100.9963 },
    ciudad: "Saltillo",
    estado: "Coahuila de Zaragoza",
    pais: "México",
    postal: "25204",
    direccion: "Blvd. Venustiano Carranza 3450, Saltillo, Coahuila",
    telefono: "844-123-4567",
    horarios: "13:00 - 23:00",
    activo: true,
    capacidad: 80,
    tipoDeComida: "Cortes de Carne",
    calificacion: 4.8,
    zona: "Norte",
    fotos: [
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1558030006-450675393462?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&auto=format&fit=crop&q=80",
    ],
    precios: "$$$",
    etiquetas: ["Terraza", "Cortes Premium", "Negocios"],
    horariosReserva: ["6:00 p.m.", "7:30 p.m.", "9:00 p.m.", "9:30 p.m."]
  },
  {
    _id: "suc2",
    nombre: "El Chino del Norte",
    descripcion: "Cocina urbana del norte de México con mariscos frescos y mixología de autor. Cada platillo es una celebración de los sabores costeños preparados con técnicas modernas. Prueba nuestros ceviches de temporada, tacos de camarón al chipotle y la famosa torre de mariscos.",
    ubicacion: { lat: 25.4309, lng: -101.0010 },
    ciudad: "Saltillo",
    estado: "Coahuila de Zaragoza",
    pais: "México",
    postal: "25000",
    direccion: "Av. Universidad 120, Saltillo, Coahuila",
    telefono: "844-987-6543",
    horarios: "12:00 - 22:00",
    activo: true,
    capacidad: 50,
    tipoDeComida: "Mariscos y Tacos",
    calificacion: 4.7,
    zona: "Centro",
    fotos: [
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80",
    ],
    precios: "$$",
    etiquetas: ["Familiar", "Mariscos", "Casual"],
    horariosReserva: ["2:00 p.m.", "4:30 p.m.", "7:00 p.m.", "8:30 p.m."]
  },
  {
    _id: "suc3",
    nombre: "Osteria Bella Italia",
    descripcion: "Pasta artesanal fresca y pizzas a la leña hechas con ingredientes importados de Italia. Nuestra masa madre reposa 72 horas y la harina llega directamente de Nápoles. El ambiente evoca una trattoria toscana con iluminación cálida, muros de piedra y una terraza con vista al jardín.",
    ubicacion: { lat: 25.4415, lng: -100.9880 },
    ciudad: "Saltillo",
    estado: "Coahuila de Zaragoza",
    pais: "México",
    postal: "25230",
    direccion: "Blvd. Sarmiento 880, Saltillo, Coahuila",
    horarios: "14:00 - 23:00",
    activo: true,
    capacidad: 60,
    tipoDeComida: "Italiana",
    calificacion: 4.9,
    zona: "Norte",
    fotos: [
      "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=800&auto=format&fit=crop&q=80",
    ],
    precios: "$$$",
    etiquetas: ["Romántico", "Pasta Fresca", "Vinos"],
    horariosReserva: ["7:00 p.m.", "7:30 p.m.", "8:00 p.m.", "8:30 p.m."]
  },
  {
    _id: "suc4",
    nombre: "Tacos El Gran Pastor",
    descripcion: "Los mejores tacos al pastor y gringas con salsas caseras legendarias. Nuestro trompo de 50 kilos gira lentamente frente a las brasas desde las 5 de la tarde. Las tortillas se hacen a mano y las salsas — especialmente la de habanero con mango — son un secreto familiar de tres generaciones.",
    ubicacion: { lat: 25.3970, lng: -101.0050 },
    ciudad: "Saltillo",
    estado: "Coahuila de Zaragoza",
    pais: "México",
    postal: "25015",
    direccion: "Periférico Luis Echeverría 1200, Saltillo, Coahuila",
    horarios: "18:00 - 02:00",
    activo: true,
    capacidad: 100,
    tipoDeComida: "Tacos",
    calificacion: 4.6,
    zona: "Sur",
    fotos: [
      "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1624300629298-e9de39c13be5?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?w=800&auto=format&fit=crop&q=80",
    ],
    precios: "$",
    etiquetas: ["Económico", "Rápido", "Nocturno"],
    horariosReserva: ["8:00 p.m.", "9:00 p.m.", "10:00 p.m.", "11:00 p.m."]
  },
  {
    _id: "suc5",
    nombre: "Kyoto Sushi Lounge",
    descripcion: "Experiencia Omakase y sushi tradicional en una atmósfera moderna y relajante. Nuestro itamae con 15 años de experiencia en Tokio prepara cada pieza frente a ti con pescado importado dos veces por semana. Disfruta también de nuestro bar de sake artesanal y cócteles japoneses.",
    ubicacion: { lat: 25.4380, lng: -100.9945 },
    ciudad: "Saltillo",
    estado: "Coahuila de Zaragoza",
    pais: "México",
    postal: "25000",
    direccion: "Plaza Parque Centro, Saltillo, Coahuila",
    horarios: "13:00 - 23:00",
    activo: true,
    capacidad: 45,
    tipoDeComida: "Japonesa",
    calificacion: 4.8,
    zona: "Norte",
    fotos: [
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=800&auto=format&fit=crop&q=80",
    ],
    precios: "$$$",
    etiquetas: ["Sushi", "Bar de Sake", "Moderno"],
    horariosReserva: ["6:00 p.m.", "7:00 p.m.", "8:00 p.m.", "9:00 p.m."]
  },
  {
    _id: "suc6",
    nombre: "El Portal Huasteco",
    descripcion: "Auténtico sabor potosino en Saltillo: enchiladas huastecas y cecina de la región. Nuestras recetas viajan desde la Huasteca potosina con ingredientes frescos del mercado. Los desayunos son legendarios: huevos rancheros, chilaquiles verdes con pollo y el café de olla más aromático de la ciudad.",
    ubicacion: { lat: 25.4264, lng: -100.9991 },
    ciudad: "Saltillo",
    estado: "Coahuila",
    pais: "México",
    postal: "25000",
    direccion: "Calle Juárez 412, Centro Histórico, Saltillo, Coahuila",
    horarios: "08:00 - 18:00",
    activo: true,
    capacidad: 70,
    tipoDeComida: "Mexicana Tradicional",
    calificacion: 4.5,
    zona: "Centro",
    fotos: [
      "https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=800&auto=format&fit=crop&q=80",
    ],
    precios: "$$",
    etiquetas: ["Desayunos", "Tradicional", "Familiar"],
    horariosReserva: ["9:00 a.m.", "11:00 a.m.", "1:00 p.m.", "3:00 p.m."]
  }
];

