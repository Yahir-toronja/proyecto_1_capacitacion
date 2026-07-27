"use client";

import { use } from "react";
import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import {
  Store,
  MapPin,
  Phone,
  Clock,
  Users,
  LayoutGrid,
  Utensils,
  CalendarCheck,
  BookOpen,
  ArrowLeft,
  Edit3,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

import { SucursalModalForm } from "@/app/restaurante/sucursales/_components/SucursalModalForm";
import { SucursalFormState, initialFormState } from "@/app/restaurante/sucursales/_components/types";

export default function SucursalDedicadaDashboardPage({
  params,
}: {
  params: Promise<{ sucursalId: string }>;
}) {
  const { sucursalId } = use(params);
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);

  const actualizarSucursal = useMutation(api.sucursales.actualizarSucursal);

  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const esStaff = rol === "staff";

  const idConvex = sucursalId as Id<"sucursales">;
  const sucursal = datosRed?.sucursales.find((s) => s._id === idConvex);

  const mesas = useQuery(api.mesas.listarPorSucursal, { sucursalId: idConvex });
  const pedidos = useQuery(api.pedidos.listarPorSucursal, { sucursalId: idConvex });
  const reservas = useQuery(api.reservas.listarPorSucursal, { sucursalId: idConvex });

  const [modalEditOpen, setModalEditOpen] = useState(false);
  const [formData, setFormData] = useState<SucursalFormState>(initialFormState);
  const [guardando, setGuardando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const listaMesas = mesas || [];
  const listaPedidos = pedidos || [];
  const listaReservas = reservas || [];

  const mesasLibres = listaMesas.filter((m) => m.estado === "disponible").length;
  const mesasOcupadas = listaMesas.filter((m) => m.estado === "ocupada").length;
  const mesasReservadas = listaMesas.filter((m) => m.estado === "reservada").length;

  const comandasActivas = listaPedidos.filter((p) => p.estado !== "entregado" && p.estado !== "cancelado");
  const totalIngresosSucursal = listaPedidos
    .filter((p) => p.estado !== "cancelado")
    .reduce((acc, p) => acc + (p.total || 0), 0);

  const reservasPendientes = listaReservas.filter((r) => r.estado === "pendiente" || r.estado === "confirmada");

  function handleAbrirEdicion() {
    if (!sucursal) return;
    setFormData({
      _id: sucursal._id,
      nombre: sucursal.nombre || "",
      descripcion: sucursal.descripcion || "",
      direccion: sucursal.direccion || "",
      ciudad: sucursal.ciudad || "",
      estado: sucursal.estado || "",
      pais: sucursal.pais || "México",
      postal: sucursal.postal || "",
      telefono: sucursal.telefono || "",
      horarios: sucursal.horarios || "Lunes a Domingo: 12:00 - 23:00",
      capacidad: sucursal.capacidad || 50,
      maxPersonasPorReserva: sucursal.maxPersonasPorReserva || 8,
      tipoDeComida: sucursal.tipoDeComida || "Mexicana",
      activo: sucursal.activo ?? true,
      zona: sucursal.zona || "",
      precios: sucursal.precios || "$$",
      fotos: sucursal.fotos || [],
      lat: sucursal.ubicacion?.lat || 0,
      lng: sucursal.ubicacion?.lng || 0,
      horariosReserva: sucursal.horariosReserva || ["13:00 p.m.", "14:30 p.m.", "19:00 p.m.", "20:30 p.m."],
    });
    setErrorMsg(null);
    setModalEditOpen(true);
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData._id) return;
    if (!formData.nombre.trim() || !formData.direccion.trim() || !formData.ciudad.trim()) {
      setErrorMsg("El nombre, dirección y ciudad son requeridos.");
      return;
    }

    setGuardando(true);
    setErrorMsg(null);
    try {
      await actualizarSucursal({
        sucursalId: formData._id,
        nombre: formData.nombre.trim(),
        descripcion: formData.descripcion.trim() || undefined,
        direccion: formData.direccion.trim(),
        ciudad: formData.ciudad.trim(),
        estado: formData.estado.trim(),
        pais: formData.pais.trim() || "México",
        postal: formData.postal.trim(),
        telefono: formData.telefono.trim() || undefined,
        horarios: formData.horarios.trim(),
        capacidad: Number(formData.capacidad) || 10,
        maxPersonasPorReserva: Number(formData.maxPersonasPorReserva) || 8,
        tipoDeComida: formData.tipoDeComida.trim(),
        activo: formData.activo,
        zona: formData.zona.trim() || undefined,
        precios: formData.precios.trim() || undefined,
        fotos: formData.fotos,
        lat: formData.lat || 0,
        lng: formData.lng || 0,
        horariosReserva: formData.horariosReserva,
      });
      setModalEditOpen(false);
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Error al actualizar la sucursal.";
      setErrorMsg(msg);
    } finally {
      setGuardando(false);
    }
  }

  if (!sucursal) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center space-y-4">
        <p className="text-xl font-bold text-slate-800">Cargando datos de la sucursal...</p>
        <Link
          href="/restaurante"
          className="inline-flex items-center gap-2 bg-[#006847] text-white text-xs font-bold px-4 py-2.5 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al Inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Limpio de Sucursal */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!esStaff && (
              <Link
                href="/restaurante"
                className="inline-flex items-center gap-1 text-[#006847] text-xs font-bold hover:underline transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Franquicia</span>
              </Link>
            )}
            <span className="bg-emerald-50 text-[#006847] border border-emerald-200 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Sucursal Dedicada
            </span>
          </div>

          {!esStaff && (
            <button
              type="button"
              onClick={handleAbrirEdicion}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3.5 py-1.5 rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#006847]" />
              <span>Editar Configuración, Horarios y Fotos</span>
            </button>
          )}
        </div>

        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5">
            <Store className="w-7 h-7 text-[#006847]" />
            {sucursal.nombre}
          </h1>

          <p className="text-slate-500 text-xs flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {sucursal.ciudad}, {sucursal.estado} — {sucursal.direccion}
          </p>
        </div>

        <div className="pt-3 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 border-t border-slate-100">
          {sucursal.telefono && (
            <span className="flex items-center gap-1 text-slate-700">
              <Phone className="w-3.5 h-3.5 text-[#006847]" />
              {sucursal.telefono}
            </span>
          )}
          <span className="flex items-center gap-1 text-slate-700">
            <Clock className="w-3.5 h-3.5 text-[#006847]" />
            {sucursal.horarios}
          </span>
          <span className="flex items-center gap-1 text-slate-700">
            <Users className="w-3.5 h-3.5 text-[#006847]" />
            Aforo Total: {sucursal.capacidad} pax | Max Reserva: {sucursal.maxPersonasPorReserva || 8} pax
          </span>
          <span
            className={`font-bold px-2.5 py-0.5 rounded text-[11px] uppercase ${
              sucursal.activo ? "bg-emerald-50 text-[#006847] border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {sucursal.activo ? "En Línea" : "Pausada"}
          </span>
        </div>
      </div>

      {/* Accesos Directos Operativos */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Link
          href={`/restaurante/sucursales/${sucursal._id}/mesas`}
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex flex-col justify-between"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold mb-3 group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <LayoutGrid className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-xs">Mesas</h3>
            <p className="text-[11px] text-slate-500">{listaMesas.length} registradas</p>
          </div>
        </Link>

        <Link
          href={`/restaurante/sucursales/${sucursal._id}/pedidos`}
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex flex-col justify-between"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold mb-3 group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <Utensils className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-xs">Comandas POS</h3>
            <p className="text-[11px] text-slate-500">{comandasActivas.length} en cocina</p>
          </div>
        </Link>

        <Link
          href={`/restaurante/sucursales/${sucursal._id}/reservas`}
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex flex-col justify-between"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold mb-3 group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <CalendarCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-xs">Reservaciones</h3>
            <p className="text-[11px] text-slate-500">{reservasPendientes.length} pendientes</p>
          </div>
        </Link>

        <Link
          href={`/restaurante/sucursales/${sucursal._id}/menu`}
          className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex flex-col justify-between"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold mb-3 group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-xs">Menú Digital</h3>
            <p className="text-[11px] text-slate-500">Carta de la sucursal</p>
          </div>
        </Link>

        {!esStaff && (
          <Link
            href={`/restaurante/sucursales/${sucursal._id}/equipo`}
            className="bg-white border border-slate-200 hover:border-emerald-500 p-4 rounded-xl shadow-xs transition-all group flex flex-col justify-between"
          >
            <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold mb-3 group-hover:bg-emerald-50 group-hover:text-[#006847] transition-colors">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-xs">Equipo Staff</h3>
              <p className="text-[11px] text-slate-500">Personal asignado</p>
            </div>
          </Link>
        )}
      </div>

      {/* KPI Operativos de la Sucursal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Disponibilidad de Mesas
            </p>
            <p className="text-2xl font-black text-slate-900">{mesasLibres} Libres</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {mesasOcupadas} Ocupadas • {mesasReservadas} Reservadas
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <LayoutGrid className="w-5 h-5" />
          </div>
        </div>

        {/* Solo administradores y encargados ven métricas financieras de ventas */}
        {!esStaff ? (
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Ventas de la Sucursal ($)
              </p>
              <p className="text-2xl font-black text-slate-900">
                ${totalIngresosSucursal.toFixed(2)} MXN
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{listaPedidos.length} comandas procesadas</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#006847] flex items-center justify-center font-bold">
              <Utensils className="w-5 h-5" />
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Comandas en Cocina / Salón
              </p>
              <p className="text-2xl font-black text-slate-900">{comandasActivas.length} Activas</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{listaPedidos.length} comandas del turno</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#006847] flex items-center justify-center font-bold">
              <Utensils className="w-5 h-5" />
            </div>
          </div>
        )}

        <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Solicitudes de Reserva
            </p>
            <p className="text-2xl font-black text-slate-900">{reservasPendientes.length} Activas</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{listaReservas.length} reservas registradas</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <CalendarCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Modal Editar Sucursal */}
      {modalEditOpen && (
        <SucursalModalForm
          formData={formData}
          setFormData={setFormData}
          errorMsg={errorMsg}
          guardando={guardando}
          onClose={() => setModalEditOpen(false)}
          onSubmit={handleFormSubmit}
        />
      )}
    </div>
  );
}
