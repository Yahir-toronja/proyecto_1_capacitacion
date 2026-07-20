"use client";

import * as React from "react";
import {
  Users,
  Calendar as CalendarIcon,
  Clock,
  Bell,
  CheckCircle2,
  Timer,
} from "lucide-react";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { getNearestTime } from "@/components/compartidos/heroSection";
import { SucursalMock } from "@/lib/mock-data";

interface SidebarReservacionProps {
  restaurante: SucursalMock;
}

export function SidebarReservacion({ restaurante }: SidebarReservacionProps) {
  const [personas, setPersonas] = React.useState<string>("2 personas");
  const [fecha, setFecha] = React.useState<Date | undefined>(new Date());
  const [hora, setHora] = React.useState<string>(() => getNearestTime());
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
    const esHoy = fecha
      ? fecha.toDateString() === new Date().toDateString()
      : true;
    if (!esHoy) return HORARIOS;
    const ahora = new Date();
    const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
    const siguienteBloque = Math.ceil(minutosActuales / 30) * 30;
    return HORARIOS.filter((_, idx) => {
      const minutosBloque = 8 * 60 + idx * 30;
      return minutosBloque >= siguienteBloque;
    });
  }, [fecha, HORARIOS]);

  // Auto-corregir hora seleccionada
  const [prevHorarios, setPrevHorarios] = React.useState(horariosDisponibles);

  if (horariosDisponibles !== prevHorarios) {
    setPrevHorarios(horariosDisponibles);
    if (!horariosDisponibles.includes(hora)) {
      setHora(horariosDisponibles[0] ?? "");
    }
  }

  // Etiqueta legible de la fecha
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
    return esHoy
      ? "Hoy"
      : `${fecha.getDate()} ${meses[fecha.getMonth()]} ${fecha.getFullYear()}`;
  }, [fecha]);

  // Número aleatorio de reservas simulado (generado en el cliente para evitar mismatch de hidratación)
  const [reservasHoy, setReservasHoy] = React.useState<number | null>(null);

  React.useEffect(() => {
    setReservasHoy(Math.floor(Math.random() * 150) + 50);
  }, []);

  const slotsDisponibles = restaurante.horariosReserva || [];

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-5 sticky top-24">
      {/* Título */}
      <h2 className="text-lg font-bold text-gray-900 text-center">
        Haz una reservación
      </h2>

      {/* Selector de personas */}
      <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm">
        <Users className="w-4 h-4 text-gray-400" />
        <select
          value={personas}
          onChange={(e) => setPersonas(e.target.value)}
          className="outline-none bg-transparent font-medium text-gray-700 cursor-pointer flex-1"
        >
          <option value="1 persona">1 persona</option>
          <option value="2 personas">2 personas</option>
          <option value="3 personas">3 personas</option>
          <option value="4 personas">4 personas</option>
          <option value="5 personas">5 personas</option>
          <option value="6+ personas">6+ personas</option>
        </select>
      </div>

      {/* Fila de fecha y hora */}
      <div className="flex gap-2">
        {/* Fecha */}
        <div className="relative flex-1" ref={calendarRef}>
          <button
            type="button"
            onClick={() => setCalendarOpen(!calendarOpen)}
            className="flex items-center gap-2 w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 font-medium cursor-pointer hover:bg-gray-100 transition-colors focus:outline-none"
          >
            <CalendarIcon className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="truncate">{fechaLabel}</span>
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

        {/* Hora */}
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm flex-1">
          <Clock className="w-4 h-4 text-gray-400 shrink-0" />
          <select
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            className="outline-none bg-transparent font-medium text-gray-700 cursor-pointer w-full"
          >
            {horariosDisponibles.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selecciona una hora */}
      <div>
        <p className="text-sm font-bold text-gray-800 mb-2.5">
          Selecciona una hora
        </p>
        <div className="grid grid-cols-2 gap-2">
          {slotsDisponibles.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() =>
                alert(`Reservando ${restaurante.nombre} a las ${slot}`)
              }
              className="px-3 py-2 bg-[#da3743] hover:bg-[#b02a33] text-white text-sm font-bold rounded-lg transition-colors cursor-pointer text-center"
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      {/* Notificarme */}
      <button
        type="button"
        className="flex items-center justify-center gap-2 w-full border border-[#da3743] text-[#da3743] text-sm font-semibold py-2.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        Notificarme
      </button>

      {/* Estadísticas */}
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#006847]" />
          <span>
            Reservado <strong className="text-gray-900">{reservasHoy ?? "..."}</strong>
            veces hoy
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-amber-500" />
          <span>
            ¡Tuviste suerte! Todavía nos quedan
            <strong className="text-gray-900">{slotsDisponibles.length}</strong>
            horarios
          </span>
        </div>
      </div>

      {/* Ver disponibilidad completa */}
      <button
        type="button"
        className="w-full border border-gray-300 text-gray-700 text-sm font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
      >
        Ver disponibilidad completa
      </button>
    </div>
  );
}
