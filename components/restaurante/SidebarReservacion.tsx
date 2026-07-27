"use client";

import * as React from "react";
import {
  Users,
  Calendar as CalendarIcon,
  Clock,
  Flame,
  Bell,
} from "lucide-react";
import { SucursalMock } from "@/lib/mock-data";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ModalFormularioReserva } from "@/components/region/ModalFormularioReserva";

interface SidebarReservacionProps {
  restaurante: SucursalMock;
}

export function SidebarReservacion({ restaurante }: SidebarReservacionProps) {
  const [fechaStr, setFechaStr] = React.useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  const [personasStr, setPersonasStr] = React.useState("2 personas");
  const [notificacionActiva, setNotificacionActiva] = React.useState(false);

  // Obtener estrictamente los turnos configurados por esta sucursal
  const slotsDisponibles = React.useMemo(() => {
    if (restaurante.horariosReserva && restaurante.horariosReserva.length > 0) {
      return restaurante.horariosReserva;
    }
    return [""];
  }, [restaurante.horariosReserva]);

  // Límite máximo de comensales por reservación configurado por la sucursal
  const maxGrupoReserva = ((restaurante as unknown as Record<string, unknown>).maxPersonasPorReserva as number | undefined) || 20;

  const opcionesPersonas = React.useMemo(() => {
    const opciones: string[] = [];
    for (let i = 1; i <= maxGrupoReserva; i++) {
      opciones.push(i === 1 ? "1 persona" : `${i} personas`);
    }
    return opciones;
  }, [maxGrupoReserva]);

  const [hora, setHora] = React.useState(slotsDisponibles[0] || "19:00 p.m.");
  const [modalFormOpen, setModalFormOpen] = React.useState(false);
  const [slotElegidoModal, setSlotElegidoModal] = React.useState<string | null>(null);

  // Asegurar que hora refleje el primer slot cuando cambian los slots disponibles
  React.useEffect(() => {
    if (slotsDisponibles.length > 0 && !slotsDisponibles.includes(hora)) {
      setHora(slotsDisponibles[0]);
    }
  }, [slotsDisponibles, hora]);

  const isRealId = restaurante._id && restaurante._id.length > 10;
  const reservasHoyReal = useQuery(
    api.reservas.contarReservasHoy,
    isRealId ? { sucursalId: restaurante._id as Id<"sucursales"> } : "skip"
  );

  const fechaObjeto = React.useMemo(() => {
    if (!fechaStr) return new Date();
    const parts = fechaStr.split("-");
    if (parts.length === 3) {
      return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    }
    return new Date();
  }, [fechaStr]);

  function handleAbrirModal(slotHora?: string) {
    setSlotElegidoModal(slotHora || hora || slotsDisponibles[0]);
    setModalFormOpen(true);
  }

  function handleNotificarme() {
    setNotificacionActiva(true);
    alert(`Te notificaremos si se libera una mesa para ${personasStr} a las ${hora}.`);
  }

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden sticky top-24">
        {/* Top Accent Line */}
        <div className="h-2 bg-gradient-to-r from-[#da3743] via-[#006847] to-amber-500" />

        <div className="p-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Haz una reservación
            </h2>
            {/* <p className="text-[11px] text-slate-500">
              Máximo {maxGrupoReserva} comensales por reservación
            </p> */}
          </div>

          {/* Activity Counter Badge */}
          {reservasHoyReal !== undefined && reservasHoyReal > 0 && (
            <div className="flex items-center gap-2 bg-red-50/80 border border-red-200 rounded-2xl p-3 text-xs text-red-800 font-medium">
              <Flame className="w-4 h-4 shrink-0 text-[#da3743] fill-[#da3743]" />
              <span>
                <strong>{reservasHoyReal} reservaciones</strong> realizadas hoy en este restaurante.
              </span>
            </div>
          )}

          {/* 1. Selector de Cantidad de Comensales */}
          <div className="space-y-1">
            
            <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-300 rounded-2xl px-4 py-3 text-xs font-bold text-slate-800 focus-within:border-[#da3743] transition-colors">
              <Users className="w-4 h-4 text-emerald-700 shrink-0" />
              <select
                value={personasStr}
                onChange={(e) => setPersonasStr(e.target.value)}
                className="outline-none bg-transparent font-extrabold text-slate-800 cursor-pointer flex-1"
              >
                {opcionesPersonas.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-2xl px-3.5 py-3 text-xs font-medium text-slate-800 focus-within:border-[#da3743]">
                <CalendarIcon className="w-4 h-4 text-emerald-700 shrink-0" />
                <input
                  type="date"
                  value={fechaStr}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setFechaStr(e.target.value)}
                  className="outline-none bg-transparent font-extrabold text-slate-800 cursor-pointer w-full text-[11px]"
                />
              </div>
            </div>

            <div className="space-y-1">
              
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-2xl px-3.5 py-3 text-xs font-medium text-slate-800 focus-within:border-[#da3743]">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                <select
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  className="outline-none bg-transparent font-extrabold text-slate-800 cursor-pointer w-full text-[11px]"
                >
                  {slotsDisponibles.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 3. Atajos de Horarios Estrictos de la Sucursal en Pills */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Turnos oficiales de esta sucursal ({slotsDisponibles.length}):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {slotsDisponibles.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    setHora(slot);
                    handleAbrirModal(slot);
                  }}
                  className={`py-2 px-1.5 text-center font-extrabold text-[11px] rounded-xl transition-all border cursor-pointer ${
                    hora === slot
                      ? "bg-[#006847] text-white border-[#006847] shadow-xs"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Botón Secundario "Notificarme" (UBICADO ANTES DE ENCONTRAR MESA SEGÚN SOLICITUD)
          <button
            type="button"
            onClick={handleNotificarme}
            className={`w-full py-3 border text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              notificacionActiva
                ? "bg-emerald-50 border-emerald-300 text-[#006847]"
                : "border-[#da3743] text-[#da3743] hover:bg-red-50"
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>{notificacionActiva ? "Notificación Activada" : "Notificarme si se libera mesa"}</span>
          </button> */}

          
        </div>
      </div>

      {/* Modal Formulario de Reservación Real */}
      {modalFormOpen && (
        <ModalFormularioReserva
          sucursalId={restaurante._id}
          nombreSucursal={restaurante.nombre}
          direccionSucursal={restaurante.direccion}
          horaSeleccionada={slotElegidoModal || hora || "19:00 p.m."}
          fechaSeleccionada={fechaObjeto}
          onClose={() => setModalFormOpen(false)}
          onExito={(msg) => alert(msg)}
        />
      )}
    </>
  );
}
