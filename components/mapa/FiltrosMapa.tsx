"use client";

import * as React from "react";
import { Users, Calendar as CalendarIcon, Clock } from "lucide-react";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { getNearestTime } from "@/components/compartidos/heroSection";

interface FiltrosMapaProps {
  personas: string;
  setPersonas: (v: string) => void;
  fecha: Date | undefined;
  setFecha: (d: Date | undefined) => void;
  hora: string;
  setHora: (h: string) => void;
  tipoComida: string;
  setTipoComida: (v: string) => void;
  precioFiltro: string;
  setPrecioFiltro: (v: string) => void;
  opcionesComida: string[];
  opcionesPrecios: string[];
}

export function FiltrosMapa({
  personas,
  setPersonas,
  fecha,
  setFecha,
  hora,
  setHora,
  tipoComida,
  setTipoComida,
  precioFiltro,
  setPrecioFiltro,
  opcionesComida,
  opcionesPrecios,
}: FiltrosMapaProps) {
  const [calendarOpen, setCalendarOpen] = React.useState(false);
  const calendarRef = React.useRef<HTMLDivElement>(null);

  // Cerrar calendario al hacer clic fuera
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node)
      ) {
        setCalendarOpen(false);
      }
    }
    if (calendarOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [calendarOpen]);

  // Generar lista de horarios
  const HORARIOS = React.useMemo(() => {
    const times: string[] = [];
    for (let totalMin = 8 * 60; totalMin <= 23 * 60 + 30; totalMin += 30) {
      const h24 = Math.floor(totalMin / 60);
      const min = totalMin % 60;
      const period = h24 < 12 ? "a.m." : "p.m.";
      const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
      times.push(`${h12}:${min.toString().padStart(2, "0")} ${period}`);
    }
    return times;
  }, []);

  const horariosDisponibles = React.useMemo(() => {
    const esHoy = fecha ? fecha.toDateString() === new Date().toDateString() : true;
    if (!esHoy) return HORARIOS;
    const ahora = new Date();
    const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
    const siguienteBloque = Math.ceil(minutosActuales / 30) * 30;
    return HORARIOS.filter((_, idx) => {
      const minutosBloque = 8 * 60 + idx * 30;
      return minutosBloque >= siguienteBloque;
    });
  }, [fecha, HORARIOS]);

  // Auto-corregir hora seleccionada si ya no está disponible
  React.useEffect(() => {
    if (!horariosDisponibles.includes(hora)) {
      setHora(horariosDisponibles[0] ?? "");
    }
  }, [horariosDisponibles, hora]);

  // Etiqueta legible de la fecha seleccionada
  const fechaLabel = React.useMemo(() => {
    if (!fecha) return "Hoy";
    const meses = [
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
    const esHoy = fecha.toDateString() === new Date().toDateString();
    return esHoy ? "Hoy" : `${fecha.getDate()} ${meses[fecha.getMonth()]}`;
  }, [fecha]);

  const mostrarLimpiar =
    tipoComida ||
    precioFiltro ||
    personas !== "2 personas" ||
    (fecha && fecha.toDateString() !== new Date().toDateString());

  return (
    <div className="flex flex-wrap gap-2.5 items-center border-y border-gray-100 py-3 bg-gray-50/40 px-2 rounded-lg">
      {/* Selector de personas */}
      <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-sm">
        <Users className="w-3.5 h-3.5 text-gray-400" />
        <select
          value={personas}
          onChange={(e) => setPersonas(e.target.value)}
          className="outline-none bg-transparent font-medium text-gray-700 cursor-pointer"
        >
          <option value="1 persona">1 persona</option>
          <option value="2 personas">2 personas</option>
          <option value="3 personas">3 personas</option>
          <option value="4 personas">4 personas</option>
          <option value="5+ personas">5+ personas</option>
        </select>
      </div>

      {/* Selector de fecha (Día) */}
      <div className="relative" ref={calendarRef}>
        <button
          type="button"
          onClick={() => setCalendarOpen(!calendarOpen)}
          className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-sm text-gray-700 font-medium cursor-pointer hover:bg-gray-50 transition-colors focus:outline-none"
        >
          <CalendarIcon className="w-3.5 h-3.5 text-gray-400" />
          <span>{fechaLabel}</span>
        </button>

        {calendarOpen && (
          <div className="absolute left-0 top-full mt-1 bg-white border border-gray-200 shadow-xl z-50 rounded-lg overflow-hidden">
            <CalendarUI
              mode="single"
              selected={fecha}
              onSelect={(day) => {
                setFecha(day);
                setCalendarOpen(false);
              }}
              disabled={{ before: new Date() }}
            />
          </div>
        )}
      </div>

      {/* Selector de hora (Tiempo) */}
      <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-sm">
        <Clock className="w-3.5 h-3.5 text-gray-400" />
        <select
          value={hora}
          onChange={(e) => setHora(e.target.value)}
          className="outline-none bg-transparent font-medium text-gray-700 cursor-pointer"
        >
          {horariosDisponibles.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </div>

      {/* Filtro por tipo de cocina */}
      <div className="bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-sm">
        <select
          value={tipoComida}
          onChange={(e) => setTipoComida(e.target.value)}
          className="outline-none bg-transparent font-medium text-gray-700 cursor-pointer"
        >
          <option value="">Tipo de cocina (Todos)</option>
          {opcionesComida.map((comida) => (
            <option key={comida} value={comida}>
              {comida}
            </option>
          ))}
        </select>
      </div>

      {/* Filtro por precio */}
      <div className="bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-sm">
        <select
          value={precioFiltro}
          onChange={(e) => setPrecioFiltro(e.target.value)}
          className="outline-none bg-transparent font-medium text-gray-700 cursor-pointer"
        >
          <option value="">Precio (Todos)</option>
          {opcionesPrecios.map((precio) => (
            <option key={precio} value={precio}>
              {precio}
            </option>
          ))}
        </select>
      </div>

      {/* Botón de limpiar filtros */}
      {mostrarLimpiar && (
        <button
          onClick={() => {
            setTipoComida("");
            setPrecioFiltro("");
            setPersonas("2 personas");
            setFecha(new Date());
            setHora(getNearestTime());
          }}
          className="text-xs text-red-600 font-bold hover:underline ml-auto"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
