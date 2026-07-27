"use client";

import { useState } from "react";
import {
  Building,
  X,
  AlertCircle,
  CheckCircle2,
  Camera,
  MapPin,
  Clock,
  Plus,
  Trash2,
  Info,
  Sparkles,
  Users,
} from "lucide-react";
import { SucursalFormState } from "./types";

interface SucursalModalFormProps {
  formData: SucursalFormState;
  setFormData: React.Dispatch<React.SetStateAction<SucursalFormState>>;
  errorMsg: string | null;
  guardando: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SucursalModalForm({
  formData,
  setFormData,
  errorMsg,
  guardando,
  onClose,
  onSubmit,
}: SucursalModalFormProps) {
  const [tabActiva, setTabActiva] = useState<"general" | "ubicacion" | "fotos" | "horarios">("general");

  const [nuevoTurno, setNuevoTurno] = useState("");
  const [nuevaFotoUrl, setNuevaFotoUrl] = useState("");

  function handleAgregarTurno() {
    const val = nuevoTurno.trim();
    if (!val) return;
    const listaActual = formData.horariosReserva || [];
    if (listaActual.includes(val)) {
      alert("Este turno ya está agregado.");
      return;
    }
    setFormData({ ...formData, horariosReserva: [...listaActual, val] });
    setNuevoTurno("");
  }

  function handleEliminarTurno(turno: string) {
    const listaActual = formData.horariosReserva || [];
    setFormData({
      ...formData,
      horariosReserva: listaActual.filter((t) => t !== turno),
    });
  }

  function handleAgregarPresetComida() {
    const turnosComida = ["13:00 p.m.", "13:30 p.m.", "14:00 p.m.", "14:30 p.m.", "15:00 p.m."];
    const setExistente = new Set(formData.horariosReserva || []);
    turnosComida.forEach((t) => setExistente.add(t));
    setFormData({ ...formData, horariosReserva: Array.from(setExistente) });
  }

  function handleAgregarPresetCena() {
    const turnosCena = ["19:00 p.m.", "19:30 p.m.", "20:00 p.m.", "20:30 p.m.", "21:00 p.m.", "21:30 p.m."];
    const setExistente = new Set(formData.horariosReserva || []);
    turnosCena.forEach((t) => setExistente.add(t));
    setFormData({ ...formData, horariosReserva: Array.from(setExistente) });
  }

  function handleAgregarFoto() {
    const val = nuevaFotoUrl.trim();
    if (!val) return;
    const listaActual = formData.fotos || [];
    if (listaActual.includes(val)) {
      alert("Esta URL de imagen ya existe.");
      return;
    }
    setFormData({ ...formData, fotos: [...listaActual, val] });
    setNuevaFotoUrl("");
  }

  function handleEliminarFoto(index: number) {
    const listaActual = formData.fotos || [];
    setFormData({
      ...formData,
      fotos: listaActual.filter((_, i) => i !== index),
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-4 border border-slate-200 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#004d34] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center text-emerald-300 font-bold">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">
                {formData._id ? "Configuración de Sucursal" : "Registrar Nueva Sucursal"}
              </h3>
              <p className="text-xs text-emerald-200">
                {formData.nombre || "Gestiona los parámetros de tu unidad operativa."}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 flex items-center gap-1 shrink-0 overflow-x-hidden">
          <button
            type="button"
            onClick={() => setTabActiva("general")}
            className={`py-3 px-3.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              tabActiva === "general"
                ? "border-[#006847] text-[#006847] bg-white font-extrabold shadow-xs"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Datos Generales</span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva("ubicacion")}
            className={`py-3 px-3.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              tabActiva === "ubicacion"
                ? "border-[#006847] text-[#006847] bg-white font-extrabold shadow-xs"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Ubicación y Dirección</span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva("fotos")}
            className={`py-3 px-3.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              tabActiva === "fotos"
                ? "border-[#006847] text-[#006847] bg-white font-extrabold shadow-xs"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Fotografías ({(formData.fotos || []).length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva("horarios")}
            className={`py-3 px-3.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              tabActiva === "horarios"
                ? "border-[#006847] text-[#006847] bg-white font-extrabold shadow-xs"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Turnos ({(formData.horariosReserva || []).length})</span>
          </button>
        </div>

        {/* Modal Form Layout */}
        <form onSubmit={onSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-6 overflow-y-auto flex-1 space-y-5">
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* TAB 1: DATOS GENERALES */}
          {tabActiva === "general" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nombre de la Sucursal *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Sucursal Centro, Saltillo"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tipo de Comida / Gastronomía *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Cortes de Carne, Mexicana, Italiana"
                    value={formData.tipoDeComida}
                    onChange={(e) => setFormData({ ...formData, tipoDeComida: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Descripción Breve del Establecimiento
                </label>
                <textarea
                  rows={2}
                  placeholder="Ej. Restaurante de alta cocina con terraza ejecutiva y ambiente acogedor."
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847] focus:ring-1 focus:ring-[#006847]"
                />
              </div>

              {/* Aforo Total vs Máximo por Reservación */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#006847]" />
                  <span className="text-xs font-bold text-slate-800">Parámetros de Aforo y Reservación</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Aforo Total del Local (Capacidad Pax) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      required
                      value={formData.capacidad}
                      onChange={(e) =>
                        setFormData({ ...formData, capacidad: Number(e.target.value) || 10 })
                      }
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
                    />
                    <span className="text-[10px] text-slate-500 mt-0.5 block">Total de comensales que caben en el restaurante</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Máximo de Comensales por Reservación *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      required
                      value={formData.maxPersonasPorReserva || 8}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          maxPersonasPorReserva: Number(e.target.value) || 8,
                        })
                      }
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
                    />
                    <span className="text-[10px] text-slate-500 mt-0.5 block">Límite de grupo permitido en 1 sola reserva</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Teléfono de Contacto
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 844 123 4567"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nivel de Precio Promedio
                  </label>
                  <select
                    value={formData.precios}
                    onChange={(e) => setFormData({ ...formData, precios: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
                  >
                    <option value="$">$ (Económico)</option>
                    <option value="$$">$$ (Moderado)</option>
                    <option value="$$$">$$$ (Gourmet)</option>
                    <option value="$$$$">$$$$ (Exclusivo)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Horarios de Atención General *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Lunes a Domingo: 12:00 - 23:00"
                  value={formData.horarios}
                  onChange={(e) => setFormData({ ...formData, horarios: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#006847]"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Estado de Disponibilidad en la Plataforma
                </label>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, activo: true })}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      formData.activo === true
                        ? "bg-emerald-50 text-[#006847] border-emerald-300 ring-1 ring-emerald-300"
                        : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#006847]"></span>
                    En Línea (Abierto)
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, activo: false })}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      formData.activo === false
                        ? "bg-red-50 text-red-700 border-red-300 ring-1 ring-red-300"
                        : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-red-600"></span>
                    Pausada (Cerrado)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: UBICACIÓN Y DIRECCIÓN */}
          {tabActiva === "ubicacion" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Calle y Número (Dirección Física Oficial) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Av. Universidad 450, Col. San Patricio"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ciudad *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Saltillo"
                    value={formData.ciudad}
                    onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Estado *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Coahuila"
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">C.P.</label>
                  <input
                    type="text"
                    placeholder="25280"
                    value={formData.postal}
                    onChange={(e) => setFormData({ ...formData, postal: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">País</label>
                  <input
                    type="text"
                    placeholder="México"
                    value={formData.pais}
                    onChange={(e) => setFormData({ ...formData, pais: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-[#006847]"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#006847]" />
                  Coordenadas GPS (Opcionales para Mapa Interactivo)
                </label>
                <p className="text-[10px] text-slate-500">
                  Si dejas las coordenadas en 0, el portal mostrará la dirección oficial textual y la búsqueda directa en Google Maps.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Latitud</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="Ej. 25.4232"
                      value={formData.lat || ""}
                      onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-[#006847]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Longitud</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="Ej. -100.9963"
                      value={formData.lng || ""}
                      onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-[#006847]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FOTOGRAFÍAS */}
          {tabActiva === "fotos" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#006847]" />
                  Agregar Nueva Fotografía (URL de Imagen)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://ejemplo.com/fotografia.jpg"
                    value={nuevaFotoUrl}
                    onChange={(e) => setNuevaFotoUrl(e.target.value)}
                    className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-mono focus:outline-none focus:border-[#006847]"
                  />
                  <button
                    type="button"
                    onClick={handleAgregarFoto}
                    className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar</span>
                  </button>
                </div>
              </div>

              {/* Lista de Fotos */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Fotografías Registradas ({(formData.fotos || []).length})
                </label>
                {(formData.fotos || []).length === 0 ? (
                  <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
                    Sin fotografías agregadas aún. La sucursal mostrará el estado limpio institucional.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(formData.fotos || []).map((url, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <span className="w-6 h-6 rounded-full bg-emerald-100 text-[#006847] font-bold text-[11px] flex items-center justify-center shrink-0">
                            {idx === 0 ? "★" : idx + 1}
                          </span>
                          <span className="text-xs font-mono text-slate-700 truncate">{url}</span>
                          {idx === 0 && (
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded shrink-0">
                              Foto Portada
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleEliminarFoto(idx)}
                          className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                          title="Eliminar foto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: TURNOS DE RESERVA */}
          {tabActiva === "horarios" && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#006847] flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#006847]" />
                    Agregar Nuevo Turno de Reservación
                  </label>
                  <span className="text-[10px] text-emerald-700 font-semibold">Ejemplo: 14:30 p.m.</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ej. 14:30 p.m. o 20:00 p.m."
                    value={nuevoTurno}
                    onChange={(e) => setNuevoTurno(e.target.value)}
                    className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#006847]"
                  />
                  <button
                    type="button"
                    onClick={handleAgregarTurno}
                    className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1 shrink-0 shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar Turno</span>
                  </button>
                </div>
              </div>

              {/* Botones de Pre-Carga Rápida */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Carga Rápida de Plantillas de Horarios:
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleAgregarPresetComida}
                    className="bg-white hover:bg-slate-50 text-[#006847] border border-emerald-300 text-xs font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#006847]" />
                    <span>+ Plantilla Comida (13:00 - 15:00)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAgregarPresetCena}
                    className="bg-white hover:bg-slate-50 text-[#006847] border border-emerald-300 text-xs font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#006847]" />
                    <span>+ Plantilla Cena (19:00 - 21:30)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, horariosReserva: [] })}
                    className="bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    <span>Vaciar Turnos</span>
                  </button>
                </div>
              </div>

              {/* Lista Interactiva de Chips */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">
                    Turnos Habilitados ({(formData.horariosReserva || []).length})
                  </label>
                  <span className="text-[10px] text-slate-400">Haz clic en la &quot;X&quot; de un turno para eliminarlo</span>
                </div>

                {(formData.horariosReserva || []).length === 0 ? (
                  <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
                    No has configurado turnos de reservación aún. Agrega turnos manualmente o usa las plantillas rápidas.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(formData.horariosReserva || []).map((turno) => (
                      <div
                        key={turno}
                        className="bg-[#004d34] text-white px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-xs group"
                      >
                        <Clock className="w-3.5 h-3.5 text-emerald-300" />
                        <span>{turno}</span>
                        <button
                          type="button"
                          onClick={() => handleEliminarTurno(turno)}
                          className="bg-white/20 hover:bg-white/40 text-white rounded-full p-0.5 transition-colors ml-1"
                          title="Eliminar este turno"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          </div>

          {/* Modal Footer Actions - Pinned at Bottom */}
          <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
            <div className="text-[11px] text-slate-500 font-medium">
              Campos marcados con (*) son obligatorios
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-white transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="px-5 py-2 rounded-xl bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {guardando ? (
                  <span>Guardando...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{formData._id ? "Guardar Cambios" : "Crear Sucursal"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
