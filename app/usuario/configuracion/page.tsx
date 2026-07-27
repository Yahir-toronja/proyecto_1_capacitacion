"use client";

import { useUser } from "@clerk/nextjs";
import { Settings, Bell, Lock, Shield, Mail, Phone, ExternalLink } from "lucide-react";
import { useState } from "react";

export default function ConfiguracionUsuarioPage() {
  const { user, isLoaded } = useUser();
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifRecordatorios, setNotifRecordatorios] = useState(true);
  const [notifPromos, setNotifPromos] = useState(false);

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          Configuración de la Cuenta
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Ajusta tus preferencias de comunicación y seguridad.
        </p>
      </div>

      {/* Preferencias de Notificación */}
      <div className="bg-white border border-gray-200 p-6 space-y-6">
        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
          <Bell className="w-4 h-4 text-[#006847]" />
          Preferencias de Notificaciones
        </h3>

        <div className="space-y-4">
          <label className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-gray-900">Confirmaciones de reservación por correo</p>
              <p className="text-[11px] text-gray-500">Recibe comprobantes inmediatos de tus reservaciones creadas o modificadas.</p>
            </div>
            <input
              type="checkbox"
              checked={notifEmail}
              onChange={(e) => setNotifEmail(e.target.checked)}
              className="w-4 h-4 text-[#006847] focus:ring-[#006847] border-gray-300 rounded-none cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-gray-900">Recordatorio 2 horas antes de la reservación</p>
              <p className="text-[11px] text-gray-500">Alertas para no olvidar la hora de llegada a tu restaurante reservado.</p>
            </div>
            <input
              type="checkbox"
              checked={notifRecordatorios}
              onChange={(e) => setNotifRecordatorios(e.target.checked)}
              className="w-4 h-4 text-[#006847] focus:ring-[#006847] border-gray-300 rounded-none cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-gray-900">Promociones y descuentos de restaurantes</p>
              <p className="text-[11px] text-gray-500">Novedades y eventos gastronómicos en tu zona.</p>
            </div>
            <input
              type="checkbox"
              checked={notifPromos}
              onChange={(e) => setNotifPromos(e.target.checked)}
              className="w-4 h-4 text-[#006847] focus:ring-[#006847] border-gray-300 rounded-none cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Gestión de Perfil de Autenticación (Clerk) */}
      <div className="bg-white border border-gray-200 p-6 space-y-6">
        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
          <Lock className="w-4 h-4 text-[#006847]" />
          Credenciales y Seguridad
        </h3>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-emerald-50 border border-emerald-200">
          <div>
            <p className="text-xs font-bold text-emerald-950">Seguridad administrada por Clerk</p>
            <p className="text-[11px] text-emerald-800 mt-0.5">
              Puedes cambiar tu contraseña, agregar autenticación en dos pasos o gestionar tus dispositivos vinculados.
            </p>
          </div>
          <button
            onClick={() => {
              // Si Clerk tiene modal activo o redirige a perfil de usuario de Clerk
              window.open("https://accounts.clerk.com", "_blank");
            }}
            className="inline-flex items-center gap-1.5 bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2 rounded-none transition-colors whitespace-nowrap"
          >
            Administrar Cuenta
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
