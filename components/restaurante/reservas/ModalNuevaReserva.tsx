"use client";

import { useState } from "react";
import { X, Calendar, User, Phone, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface ModalNuevaReservaProps {
  sucursales: Array<{ _id: Id<"sucursales">; nombre: string; ciudad: string }>;
  guardando: boolean;
  onClose: () => void;
  onSubmit: (datos: {
    sucursalId: Id<"sucursales">;
    nombre: string;
    telefono?: string;
    correo?: string;
    numeroPersonas: number;
    fecha: number;
    nota?: string;
  }) => Promise<void>;
}

export function ModalNuevaReserva({
  sucursales,
  guardando,
  onClose,
  onSubmit,
}: ModalNuevaReservaProps) {
  const [sucursalId, setSucursalId] = useState<string>(sucursales[0]?._id || "");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [numeroPersonas, setNumeroPersonas] = useState(2);
  const [fechaStr, setFechaStr] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });
  const [horaStr, setHoraStr] = useState("14:00");
  const [nota, setNota] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sucursalId || !nombre.trim()) {
      setErrorMsg("Ingresa el nombre del cliente y la sucursal.");
      return;
    }

    try {
      setErrorMsg(null);
      const [year, month, day] = fechaStr.split("-").map(Number);
      const [hours, minutes] = horaStr.split(":").map(Number);
      const fechaMs = new Date(year, month - 1, day, hours, minutes).getTime();

      if (fechaMs < Date.now() - 15 * 60 * 1000) {
        setErrorMsg("La fecha y hora de la reserva no pueden ser en el pasado.");
        return;
      }

      const numPax = Number(numeroPersonas) || 2;
      if (numPax <= 0 || numPax > 30) {
        setErrorMsg("El número de personas debe estar entre 1 y 30 personas.");
        return;
      }

      await onSubmit({
        sucursalId: sucursalId as Id<"sucursales">,
        nombre: nombre.trim(),
        telefono: telefono.trim() || undefined,
        correo: correo.trim() || undefined,
        numeroPersonas: Number(numeroPersonas) || 2,
        fecha: fechaMs,
        nota: nota.trim() || undefined,
      });
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Ocurrió un error al registrar la reservación.";
      setErrorMsg(msg);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden my-8 border border-slate-100">
        {/* Header */}
        <div className="bg-[#004d34] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-bold">
              <Calendar className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight">Nueva Reservación</h3>
              <p className="text-xs text-emerald-200">
                Registra solicitudes presenciales o telefónicas de mesa.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Sucursal *</label>
            <select
              value={sucursalId}
              onChange={(e) => setSucursalId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
            >
              {sucursales.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.nombre} ({s.ciudad})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nombre del Comensal *</label>
            <input
              type="text"
              required
              placeholder="Ej. Juan Pérez"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Teléfono</label>
              <input
                type="tel"
                placeholder="55-1234-5678"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Personas *</label>
              <input
                type="number"
                min={1}
                max={50}
                required
                value={numeroPersonas}
                onChange={(e) => setNumeroPersonas(Number(e.target.value) || 2)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Fecha *</label>
              <input
                type="date"
                required
                value={fechaStr}
                onChange={(e) => setFechaStr(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Hora *</label>
              <input
                type="time"
                required
                value={horaStr}
                onChange={(e) => setHoraStr(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Notas u Ocasión</label>
            <input
              type="text"
              placeholder="Ej. Cumpleaños, Mesa cerca de ventana"
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-medium focus:outline-none focus:border-[#006847]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-5 py-2.5 rounded-xl bg-[#006847] hover:bg-[#005137] text-white font-bold transition-all shadow-sm flex items-center gap-2"
            >
              {guardando ? (
                <span>Guardando...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Crear Reservación</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
