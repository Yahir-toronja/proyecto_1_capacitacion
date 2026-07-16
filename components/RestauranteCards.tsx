"use client";

import * as React from "react";
import { Star, MapPin, DollarSign, ChevronLeft, ChevronRight } from "lucide-react";

// Estructura de datos basada exactamente en tu schema de "sucursales"
export interface SucursalMock {
  _id: string;
  nombre: string;
  descripcion?: string;
  direccion: string;
  telefono?: string;
  horarios: string;
  activo: boolean;
  capacidad: number;
  tipoDeComida: string;
  calificacion?: number;
  zona?: string;
  fotos?: string[];
  paginaWeb?: string;
  precios?: string; // Ej: "$$$", "$$", "$"
  // Campos extra para simular la lógica de OpenTable/Resy
  etiquetas?: string[]; // Ej: ["Terraza", "Ideal para grupos"]
  horariosReserva?: string[]; // Slots de reserva rápida: ["19:00", "19:30", "20:00"]
}

// Datos de prueba realistas para México
export const MOCK_SUCURSALES: SucursalMock[] = [
  {
    _id: "suc1",
    nombre: "La Cabrera Saltillo",
    descripcion: "Cortes de carne premium al estilo argentino con una excelente cava de vinos.",
    direccion: "Blvd. Venustiano Carranza 3450, Saltillo, Coahuila",
    telefono: "844-123-4567",
    horarios: "13:00 - 23:00",
    activo: true,
    capacidad: 80,
    tipoDeComida: "Cortes de Carne",
    calificacion: 4.8,
    zona: "Norte",
    fotos: ["https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80"],
    precios: "$$$",
    etiquetas: ["Terraza", "Cortes Premium", "Negocios"],
    horariosReserva: ["6:00 p.m.", "7:30 p.m.", "9:00 p.m.", "9:30 p.m."]
  },
  {
    _id: "suc2",
    nombre: "El Chino del Norte",
    descripcion: "Cocina urbana del norte de México con mariscos frescos y mixología de autor.",
    direccion: "Av. Universidad 120, Saltillo, Coahuila",
    telefono: "844-987-6543",
    horarios: "12:00 - 22:00",
    activo: true,
    capacidad: 50,
    tipoDeComida: "Mariscos y Tacos",
    calificacion: 4.7,
    zona: "Centro",
    fotos: ["https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=80"],
    precios: "$$",
    etiquetas: ["Familiar", "Mariscos", "Casual"],
    horariosReserva: ["2:00 p.m.", "4:30 p.m.", "7:00 p.m.", "8:30 p.m."]
  },
  {
    _id: "suc3",
    nombre: "Osteria Bella Italia",
    descripcion: "Pasta artesanal fresca y pizzas a la leña hechas con ingredientes importados de Italia.",
    direccion: "Blvd. Sarmiento 880, Saltillo, Coahuila",
    horarios: "14:00 - 23:00",
    activo: true,
    capacidad: 60,
    tipoDeComida: "Italiana",
    calificacion: 4.9,
    zona: "Norte",
    fotos: ["https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?w=600&auto=format&fit=crop&q=80"],
    precios: "$$$",
    etiquetas: ["Romántico", "Pasta Fresca", "Vinos"],
    horariosReserva: ["7:00 p.m.", "7:30 p.m.", "8:00 p.m.", "8:30 p.m."]
  },
  {
    _id: "suc4",
    nombre: "Tacos El Gran Pastor",
    descripcion: "Los mejores tacos al pastor y gringas con salsas caseras legendarias.",
    direccion: "Periférico Luis Echeverría 1200, Saltillo, Coahuila",
    horarios: "18:00 - 02:00",
    activo: true,
    capacidad: 100,
    tipoDeComida: "Tacos",
    calificacion: 4.6,
    zona: "Sur",
    fotos: ["https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600&auto=format&fit=crop&q=80"],
    precios: "$",
    etiquetas: ["Económico", "Rápido", "Nocturno"],
    horariosReserva: ["8:00 p.m.", "9:00 p.m.", "10:00 p.m.", "11:00 p.m."]
  },
  {
    _id: "suc5",
    nombre: "Kyoto Sushi Lounge",
    descripcion: "Experiencia Omakase y sushi tradicional en una atmósfera moderna y relajante.",
    direccion: "Plaza Parque Centro, Saltillo, Coahuila",
    horarios: "13:00 - 23:00",
    activo: true,
    capacidad: 45,
    tipoDeComida: "Japonesa",
    calificacion: 4.8,
    zona: "Norte",
    fotos: ["https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80"],
    precios: "$$$",
    etiquetas: ["Sushi", "Bar de Sake", "Moderno"],
    horariosReserva: ["6:00 p.m.", "7:00 p.m.", "8:00 p.m.", "9:00 p.m."]
  },
  {
    _id: "suc6",
    nombre: "El Portal Huasteco",
    descripcion: "Auténtico sabor potosino en Saltillo: enchiladas huastecas y cecina de la región.",
    direccion: "Calle Juárez 412, Centro Histórico, Saltillo, Coahuila",
    horarios: "08:00 - 18:00",
    activo: true,
    capacidad: 70,
    tipoDeComida: "Mexicana Tradicional",
    calificacion: 4.5,
    zona: "Centro",
    fotos: ["https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=600&auto=format&fit=crop&q=80"],
    precios: "$$",
    etiquetas: ["Desayunos", "Tradicional", "Familiar"],
    horariosReserva: ["9:00 a.m.", "11:00 a.m.", "1:00 p.m.", "3:00 p.m."]
  }
];

// Helper para verificar si la hora seleccionada cae dentro de un rango de servicio
function isTimeWithinRange(timeStr: string, rangeStr: string): boolean {
  try {
    const timeMatch = timeStr.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)$/i);
    if (!timeMatch) return true;
    let [_, hStr, mStr, period] = timeMatch;
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (period.toLowerCase() === "p.m." && h !== 12) h += 12;
    if (period.toLowerCase() === "a.m." && h === 12) h = 0;
    const targetMinutes = h * 60 + m;

    const rangeMatch = rangeStr.match(/^(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})$/);
    if (!rangeMatch) return true;
    const [__, startH, startM, endH, endM] = rangeMatch.map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    if (endMinutes < startMinutes) {
      return targetMinutes >= startMinutes || targetMinutes <= endMinutes;
    }
    return targetMinutes >= startMinutes && targetMinutes <= endMinutes;
  } catch (e) {
    return true;
  }
}

// Tarjeta individual de Restaurante (Sucursal)
export function RestaurantCard({ 
  sucursal, 
  selectedTime, 
  fecha 
}: { 
  sucursal: SucursalMock; 
  selectedTime?: string; 
  fecha?: Date;
}) {
  const imageUrl = sucursal.fotos?.[0] || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80";

  // Filtra los horariosReserva FIJOS de la sucursal:
  // Solo muestra los slots que sean >= la hora seleccionada en el filtro.
  // Los slots nunca se generan dinámicamente; son los datos reales de la sucursal.
  const availableSlots = React.useMemo(() => {
    const fixed = sucursal.horariosReserva || [];
    if (!selectedTime) return fixed;

    // Convierte un string de hora "7:30 p.m." → minutos totales desde medianoche
    function toMinutes(timeStr: string): number {
      const match = timeStr.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)$/i);
      if (!match) return -1;
      let h = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      const period = match[3].toLowerCase();
      if (period === "p.m." && h !== 12) h += 12;
      if (period === "a.m." && h === 12) h = 0;
      return h * 60 + m;
    }

    const selectedMinutes = toMinutes(selectedTime);

    // Solo mostramos los slots fijos que sean >= la hora del filtro
    return fixed.filter((slot) => toMinutes(slot) >= selectedMinutes);
  }, [selectedTime, sucursal.horariosReserva]);

  // Formatea el texto de reserva según el día seleccionado
  const reservaLabel = React.useMemo(() => {
    if (!fecha) return "Reservar:";
    const today = new Date();
    if (fecha.toDateString() === today.toDateString()) return "Reservar hoy:";
    
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    if (fecha.toDateString() === tomorrow.toDateString()) return "Reservar mañana:";

    const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    return `Reservar ${fecha.getDate()} ${months[fecha.getMonth()]}:`;
  }, [fecha]);

  return (
    <div className="flex flex-col bg-white border border-gray-150 rounded-none overflow-hidden group shadow-sm hover:shadow-md transition-shadow w-[280px] shrink-0">
      {/* Imagen con badge superior */}
      <div className="relative h-44 w-full overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={sucursal.nombre}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {sucursal.etiquetas && sucursal.etiquetas.length > 0 && (
          <span className="absolute top-3 left-3 bg-[#006847] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1">
            {sucursal.etiquetas[0]}
          </span>
        )}
      </div>

      {/* Contenido descriptivo */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-[#006847] transition-colors truncate">
          {sucursal.nombre}
        </h3>
        
        {/* Rating & reviews */}
        <div className="flex items-center gap-1 mt-1 text-sm">
          <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400 shrink-0" />
          <span className="font-bold text-gray-800">{sucursal.calificacion || "Nuevo"}</span>
          <span className="text-gray-400 text-xs">(100+ reseñas)</span>
        </div>

        {/* Cocina, Precios y Zona */}
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2 font-medium">
          <span className="truncate">{sucursal.tipoDeComida}</span>
          <span>•</span>
          <span className="text-gray-700 font-semibold">{sucursal.precios || "$$"}</span>
          <span>•</span>
          <span className="truncate">{sucursal.zona }</span>
        </div>

        {/* Reserva rápida: Botones de horarios */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400 mb-2">
            {reservaLabel}
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {availableSlots.map((time) => (
              <button
                key={time}
                type="button"
                className="bg-gray-50 hover:bg-[#e8003d] hover:text-white border border-gray-200 hover:border-[#e8003d] text-gray-700 font-bold text-[11px] py-1.5 text-center transition-all cursor-pointer rounded-none"
                onClick={() => alert(`Reservando ${sucursal.nombre} a las ${time}`)}
              >
                {time}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Fila / Carrusel de Categoría
export function CategoryRow({ 
  title, 
  subtitle, 
  sucursales,
  selectedTime,
  fecha
}: { 
  title: string; 
  subtitle?: string; 
  sucursales: SucursalMock[];
  selectedTime?: string;
  fecha?: Date;
}) {
  const rowRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth * 0.75 : scrollLeft + clientWidth * 0.75;
      rowRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full py-8 border-b border-gray-100 last:border-0">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1 font-medium">
              {subtitle}
            </p>
          )}
        </div>
        
        {/* Controles de Navegación del Carrusel */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="p-2 border border-gray-200 hover:border-gray-450 hover:bg-gray-50 text-gray-600 transition-all cursor-pointer rounded-none"
            aria-label="Deslizar izquierda"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="p-2 border border-gray-200 hover:border-gray-450 hover:bg-gray-50 text-gray-600 transition-all cursor-pointer rounded-none"
            aria-label="Deslizar derecha"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Contenedor horizontal con scroll */}
      <div
        ref={rowRef}
        className="flex gap-6 overflow-x-auto scroll-smooth pb-4 no-scrollbar snap-x snap-mandatory"
        style={{ scrollbarWidth: "none" }}
      >
        {sucursales.map((suc) => (
          <div key={suc._id} className="snap-start">
            <RestaurantCard 
              sucursal={suc} 
              selectedTime={selectedTime}
              fecha={fecha}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
