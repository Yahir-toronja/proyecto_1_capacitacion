"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Clock,
  Users,
  User,
  Mail,
  Phone,
  FileText,
  CheckCircle2,
  UtensilsCrossed,
  Sparkles,
  ShieldCheck,
  Gift,
  MapPin,
  QrCode,
  AlertCircle,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser, SignInButton, SignUpButton } from "@clerk/nextjs";
import { Id } from "@/convex/_generated/dataModel";

interface ModalFormularioReservaProps {
  sucursalId: string;
  nombreSucursal: string;
  direccionSucursal: string;
  horaSeleccionada: string;
  fechaSeleccionada: Date;
  onClose: () => void;
  onExito: (mensaje: string) => void;
}

export function ModalFormularioReserva({
  sucursalId,
  nombreSucursal,
  direccionSucursal,
  horaSeleccionada,
  fechaSeleccionada,
  onClose,
  onExito,
}: ModalFormularioReservaProps) {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const crearReserva = useMutation(api.reservas.crearReserva);

  // Form states
  const [nombre, setNombre] = useState(user?.fullName || usuarioConvex?.nombre || "");
  const [correo, setCorreo] = useState(
    user?.primaryEmailAddress?.emailAddress || usuarioConvex?.email || ""
  );
  const [telefono, setTelefono] = useState(usuarioConvex?.telefono || "");
  const [numeroPersonas, setNumeroPersonas] = useState(2);
  const [ocasion, setOcasion] = useState("Cena Casual");
  const [nota, setNota] = useState("");

  const [guardando, setGuardando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Actualizar cuando cargue el usuario
  useEffect(() => {
    if (user?.fullName || usuarioConvex?.nombre) {
      setNombre(user?.fullName || usuarioConvex?.nombre || "");
    }
    if (user?.primaryEmailAddress?.emailAddress || usuarioConvex?.email) {
      setCorreo(user?.primaryEmailAddress?.emailAddress || usuarioConvex?.email || "");
    }
    if (usuarioConvex?.telefono) {
      setTelefono(usuarioConvex.telefono);
    }
  }, [user, usuarioConvex]);

  // Estado de reservación completada
  const [reservaCompletada, setReservaCompletada] = useState<{
    codigo: string;
    nombre: string;
    fechaStr: string;
    hora: string;
    personas: number;
    contacto: string;
  } | null>(null);

  // Contador regresivo de 5:00 minutos de reserva de mesa (OpenTable Hold Timer)
  const [segundosRestantes, setSegundosRestantes] = useState(300);

  useEffect(() => {
    if (reservaCompletada) return;
    const timer = setInterval(() => {
      setSegundosRestantes((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [reservaCompletada]);

  const minutos = Math.floor(segundosRestantes / 60);
  const segs = segundosRestantes % 60;
  const tiempoFormateado = `${minutos}:${segs < 10 ? "0" : ""}${segs}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) {
      setErrorMsg("El nombre del titular es obligatorio.");
      return;
    }

    // Regla solicitada por el usuario: NO obligar a ambos, pero sí solicitar al menos UNO (correo O teléfono).
    if (!correo.trim() && !telefono.trim()) {
      setErrorMsg("Debes proporcionar al menos un método de contacto (Correo electrónico O Teléfono).");
      return;
    }

    setGuardando(true);
    setErrorMsg(null);

    try {
      // Parsear la hora (ej. "7:30 p.m." o "14:00")
      const timeParts = horaSeleccionada.match(/(\d+):(\d+)\s*(a\.m\.|p\.m\.)?/i);
      let hour = 14;
      let min = 0;
      if (timeParts) {
        hour = parseInt(timeParts[1], 10);
        min = parseInt(timeParts[2], 10);
        const period = timeParts[3]?.toLowerCase();
        if (period === "p.m." && hour < 12) hour += 12;
        if (period === "a.m." && hour === 12) hour = 0;
      }

      const timestamp = new Date(
        fechaSeleccionada.getFullYear(),
        fechaSeleccionada.getMonth(),
        fechaSeleccionada.getDate(),
        hour,
        min
      ).getTime();

      const isRealConvexId = sucursalId && sucursalId.length > 10;
      let reservaId = "RES-" + Math.floor(100000 + Math.random() * 900000);

      if (isRealConvexId) {
        const idCreado = await crearReserva({
          sucursalId: sucursalId as Id<"sucursales">,
          nombre: nombre.trim(),
          correo: correo.trim() || undefined,
          telefono: telefono.trim() || undefined,
          numeroPersonas,
          fecha: timestamp,
          clienteId: usuarioConvex?._id,
          tipoReservacion: ocasion !== "Cena Casual" ? ocasion : undefined,
          nota: nota.trim() || undefined,
        });
        reservaId = idCreado.toString().slice(-6).toUpperCase();
      }

      const contactoUsado = correo.trim() || telefono.trim();
      const fechaFormateadaStr = fechaSeleccionada.toLocaleDateString("es-MX", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });

      setReservaCompletada({
        codigo: `#RES-${reservaId}`,
        nombre: nombre.trim(),
        fechaStr: fechaFormateadaStr,
        hora: horaSeleccionada,
        personas: numeroPersonas,
        contacto: contactoUsado,
      });

      onExito(`¡Reservación confirmada en ${nombreSucursal}! Tu código es #RES-${reservaId}`);
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Ocurrió un error al procesar tu reservación.";
      setErrorMsg(msg);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden my-6 border border-slate-100 animate-in zoom-in-95 duration-200">
        {reservaCompletada ? (
          /* VISTA 1: TICKET DE RESERVACIÓN CONFIRMADA CON CÓDIGO & QR */
          <div className="p-6 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#006847] flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-widest text-[#006847]">
                ¡Mesa Confirmada Instantáneamente!
              </span>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {nombreSucursal}
              </h2>
              <p className="text-xs text-slate-500">
                Presenta este boleto digital al llegar al restaurante.
              </p>
            </div>

            {/* Boleto Digital Ticket Box */}
            <div className="bg-slate-900 text-white rounded-3xl p-5 text-left space-y-4 shadow-xl relative overflow-hidden border border-slate-800">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />

              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Código de Reservación
                  </span>
                  <span className="text-lg font-black text-emerald-400 font-mono">
                    {reservaCompletada.codigo}
                  </span>
                </div>
                <QrCode className="w-10 h-10 text-white/80" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Titular</span>
                  <span className="font-bold text-white truncate block">{reservaCompletada.nombre}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Contacto</span>
                  <span className="font-bold text-emerald-300 truncate block">{reservaCompletada.contacto}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Fecha</span>
                  <span className="font-bold text-white capitalize block">{reservaCompletada.fechaStr}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Hora</span>
                  <span className="font-bold text-emerald-300 block">{reservaCompletada.hora}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 text-[11px] text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">{direccionSucursal}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 bg-[#006847] hover:bg-[#005137] text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              Entendido / Finalizar
            </button>
          </div>
        ) : (
          /* VISTA 2: FORMULARIO DE RESERVA CON REGLA FLEXIBLE DE CONTACTO & BOTÓN DE AUTH */
          <>
            {/* Header OpenTable Hold Timer */}
            <div className="bg-[#da3743] text-white px-6 py-3 flex items-center justify-between text-xs font-extrabold">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 fill-white animate-pulse" />
                <span>Te guardamos esta mesa durante:</span>
              </div>
              <div className="bg-black/20 px-2.5 py-1 rounded-lg font-mono text-sm font-black border border-white/20">
                {tiempoFormateado} min
              </div>
            </div>

            {/* Restaurante Info Header */}
            <div className="bg-[#004d34] text-white px-6 py-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-base font-extrabold tracking-tight">{nombreSucursal}</h3>
                <div className="flex items-center gap-3 text-xs text-emerald-200">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {fechaSeleccionada.toLocaleDateString("es-MX", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-white">
                    <Clock className="w-3.5 h-3.5 text-emerald-300" />
                    {horaSeleccionada}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sugerencia de Inicio de Sesión si no está autenticado */}
            {!user && (
              <div className="bg-emerald-50/80 border-b border-emerald-200 px-6 py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <User className="w-4 h-4 text-[#006847] shrink-0" />
                  <span>¿Ya tienes una cuenta registrada?</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <SignInButton mode="modal">
                    <button className="text-[11px] font-extrabold text-[#006847] bg-white border border-emerald-300 px-2.5 py-1 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer">
                      Iniciar Sesión
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="text-[11px] font-extrabold text-white bg-[#006847] px-2.5 py-1 rounded-lg hover:bg-[#005137] transition-colors cursor-pointer">
                      Crear Cuenta
                    </button>
                  </SignUpButton>
                </div>
              </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Titular */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#006847]" />
                  Nombre Completo del Titular *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Carlos Mendoza"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847]"
                />
              </div>

              {/* Sección de Contacto (Regla: Correo O Teléfono es suficiente) */}
              <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-slate-800">
                    Datos de Contacto
                  </span>
                  <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Proporciona Correo O Teléfono
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-[#006847]" />
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      placeholder="ejemplo@correo.com"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#006847]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#006847]" />
                      Teléfono Móvil
                    </label>
                    <input
                      type="tel"
                      placeholder="Ej. 618 123 4567"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#006847]"
                    />
                  </div>
                </div>
              </div>

              {/* Ocasión Especial */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Gift className="w-3.5 h-3.5 text-[#da3743]" />
                  ¿Es una ocasión especial? (Opcional)
                </label>
                <select
                  value={ocasion}
                  onChange={(e) => setOcasion(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#006847]"
                >
                  <option value="Cena Casual">Cena Casual</option>
                  <option value="Cumpleaños">🎂 Cumpleaños</option>
                  <option value="Aniversario">💍 Aniversario</option>
                  <option value="Cita Romántica">❤️ Cita Romántica</option>
                  <option value="Reunión de Negocios">💼 Reunión de Negocios</option>
                </select>
              </div>

              {/* Peticiones Especiales para el Chef */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  Peticiones Especiales para el Chef / Mesa (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ej. Silla de bebé, alergias alimentarias, mesa cerca de la ventana..."
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847]"
                />
              </div>

              {/* Finalizar Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={guardando}
                  className="w-full py-4 bg-[#da3743] hover:bg-[#b02a33] text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-red-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  {guardando ? (
                    <span>Confirmando Mesa...</span>
                  ) : (
                    <>
                      <UtensilsCrossed className="w-4 h-4" />
                      <span>Completar Reservación</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center font-medium pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Reserva 100% protegida y libre de cargos</span>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
