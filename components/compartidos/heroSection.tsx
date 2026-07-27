"use client";

import * as React from "react";
import {
  Search,
  Calendar as CalendarIcon,
  Clock,
  Users,
  Navigation,
} from "lucide-react";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { useParams, useRouter } from "next/navigation";
import { getGeoCache } from "@/lib/geo-cache";

// Genera todos los horarios de 8:00 a.m. a 11:30 p.m. en intervalos de 30 min
function generateTimes(): string[] {
  const times: string[] = [];
  for (let totalMin = 8 * 60; totalMin <= 23 * 60 + 30; totalMin += 30) {
    const h24 = Math.floor(totalMin / 60);
    const min = totalMin % 60;
    const period = h24 < 12 ? "a.m." : "p.m.";
    const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
    times.push(`${h12}:${min.toString().padStart(2, "0")} ${period}`);
  }
  return times;
}

const TIMES = generateTimes();

// Detecta el slot de 30 min más cercano a la hora actual
export function getNearestTime(): string {
  const now = new Date();
  const currentMin = now.getHours() * 60 + now.getMinutes();
  // Redondear hacia arriba al siguiente bloque de 30 min
  const nextSlotMin = Math.ceil(currentMin / 30) * 30;
  // Limitar al rango 8:00 a.m. - 11:30 p.m.
  const clampedMin = Math.min(Math.max(nextSlotMin, 8 * 60), 23 * 60 + 30);
  const h24 = Math.floor(clampedMin / 60);
  const min = clampedMin % 60;
  const period = h24 < 12 ? "a.m." : "p.m.";
  const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
  return `${h12}:${min.toString().padStart(2, "0")} ${period}`;
}
const PEOPLE = [
  "1 persona",
  "2 personas",
  "3 personas",
  "4 personas",
  "5 personas",
  "6 personas",
  "7 personas",
  "8 personas",
  "9 personas",
  "10 personas",
  "11 personas",
  "12 personas",
  "13 personas",
  "14 personas",
  "15 personas",
  "16 personas",
  "17 personas",
  "18 personas",
  "19 personas",
  "20 personas",
];

function getTodayLabel() {
  const now = new Date();
  const day = now.getDate();
  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  return `${day} ${months[now.getMonth()]}`;
}

interface HeroSectionProps {
  fecha: Date | undefined;
  setFecha: (f: Date | undefined) => void;
  selectedTime: string;
  setSelectedTime: (t: string) => void;
  selectedPeople: string;
  setSelectedPeople: (p: string) => void;
}

export function HeroSection({
  fecha,
  setFecha,
  selectedTime,
  setSelectedTime,
  selectedPeople,
  setSelectedPeople,
}: HeroSectionProps) {
  const params = useParams();
  const router = useRouter();
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  // Leer ubicación detectada desde el caché global (ya detectada por el Navbar)
  const cachedGeo = getGeoCache();
  const estadoDetectado = cachedGeo.estado;
  const ciudadDetectada = cachedGeo.ciudad;

  function toSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  const handleVamos = () => {
    const estado = params?.estado as string | undefined;
    const ciudad = params?.ciudad as string | undefined;

    if (estado && ciudad) {
      router.push(`/region/${estado}/${ciudad}/maps`);
    } else {
      const estadoSlug = toSlug(estadoDetectado || "coahuila-de-zaragoza");
      const ciudadSlug = toSlug(ciudadDetectada || "saltillo");
      router.push(`/region/${estadoSlug}/${ciudadSlug}/maps`);
    }
  };
  const calendarRef = React.useRef<HTMLDivElement>(null);
  const today = getTodayLabel();

  // Cierra el calendario al hacer clic fuera
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node)
      ) {
        setCalendarOpen(false);
      }
    }
    if (calendarOpen)
      document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [calendarOpen]);

  // Determina si la fecha seleccionada es hoy
  const isToday = fecha
    ? fecha.toDateString() === new Date().toDateString()
    : true;

  // Filtra los horarios: si es hoy, elimina los que ya pasaron
  const availableTimes = React.useMemo(() => {
    if (!isToday) return TIMES;
    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();
    const nearestSlotMin = Math.ceil(currentMin / 30) * 30;
    return TIMES.filter((_, idx) => {
      const slotMin = 8 * 60 + idx * 30;
      return slotMin >= nearestSlotMin;
    });
  }, [isToday]);

  // Si el tiempo seleccionado ya no está disponible, auto-corregir
  React.useEffect(() => {
    if (!availableTimes.includes(selectedTime)) {
      setSelectedTime(availableTimes[0] ?? "");
    }
  }, [availableTimes, selectedTime]);

  // Formatea la fecha seleccionada para el botón
  const fechaLabel = React.useMemo(() => {
    if (!fecha) return today;
    if (isToday) return today;
    const months = [
      "ene",
      "feb",
      "mar",
      "abr",
      "may",
      "jun",
      "jul",
      "ago",
      "sep",
      "oct",
      "nov",
      "dic",
    ];
    return `${fecha.getDate()} ${months[fecha.getMonth()]}`;
  }, [fecha, isToday, today]);

  const handleSelectFecha = (day: Date | undefined) => {
    setFecha(day);
    setCalendarOpen(false);
  };

  return (
    <section className="relative w-full min-h-[520px] flex flex-col items-center justify-center ">
      {/* Imagen de fondo */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      />
      {/* Overlay oscuro para legibilidad */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Contenido */}
      <div className="relative z-10 flex flex-col items-center px-4 py-16 w-full max-w-5xl mx-auto text-center">
        {/* Título */}
        <h1 className="text-5xl md:text-6xl font-black text-white uppercase tracking-tight mb-4 drop-shadow-lg">
          Descubre tu próxima
          <br />
          <span className="text-[#006847]">experiencia gastronómica</span>
        </h1>
        <p className="text-white/80 text-lg md:text-xl max-w-xl mb-10 leading-relaxed">
          Reserva mesa en los mejores restaurantes de México. Rápido, fácil y
          sin complicaciones.
        </p>

        {/* Barra de búsqueda */}
        <div className="w-full max-w-4xl bg-white shadow-2xl flex flex-col md:flex-row items-stretch rounded-none  border border-gray-200 ">
          {/* Fecha */}
          <div
            className="relative flex items-center gap-2 px-4 py-3 border-b md:border-b-0 md:border-r border-gray-200 flex-1 min-w-0"
            ref={calendarRef}
          >
            <button
              type="button"
              onClick={() => setCalendarOpen(!calendarOpen)}
              className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-[#006847] transition-colors focus:outline-none w-full"
            >
              <CalendarIcon className="h-4 w-4 text-gray-400 shrink-0" />
              <span>{fechaLabel}</span>
            </button>

            {calendarOpen && (
              <div className="absolute left-0 top-full mt-1 bg-white border border-gray-200 shadow-xl z-40">
                <CalendarUI
                  mode="single"
                  selected={fecha}
                  onSelect={handleSelectFecha}
                  disabled={{ before: new Date() }}
                />
              </div>
            )}
          </div>

          {/* Hora */}
          <div className="flex items-center gap-2 px-4 py-3 border-b md:border-b-0 md:border-r border-gray-200 flex-1 min-w-0">
            <Clock className="h-4 w-4 text-gray-400 shrink-0" />
            <select
              className="text-sm text-gray-700 bg-transparent border-none outline-none w-full cursor-pointer"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
            >
              {availableTimes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Personas */}
          <div className="flex items-center gap-2 px-4 py-3 border-b md:border-b-0 md:border-r border-gray-200 flex-1 min-w-0">
            <Users className="h-4 w-4 text-gray-400 shrink-0" />
            <select
              className="text-sm text-gray-700 bg-transparent border-none outline-none w-full cursor-pointer"
              value={selectedPeople}
              onChange={(e) => setSelectedPeople(e.target.value)}
            >
              {PEOPLE.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Búsqueda de texto */}
          {/*
          <div className="flex items-center gap-2 px-4 py-3 flex-[2] min-w-0 border-b md:border-b-0">
            <Search className="h-4 w-4 text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Ubicación, restaurante o cocina"
              className="text-sm text-gray-700 bg-transparent border-none outline-none w-full placeholder:text-gray-400"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div> */}

          {/* Botón CTA */}
          <button
            type="button"
            onClick={handleVamos}
            className="bg-[#e8003d] hover:bg-[#c0002f] text-white font-bold text-sm px-8 py-4 transition-colors uppercase tracking-wide shrink-0 cursor-pointer"
          >
            ¡Vamos!
          </button>
        </div>
      </div>
    </section>
  );
}
