"use client";

import { useState, ChangeEvent } from "react";
import { useUser, SignOutButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Calendar,
  ShieldCheck,
  Heart,
  Utensils,
  Camera,
  Upload,
  Loader2,
  Store,
  Clock,
  CheckCircle2,
  AlertCircle,
  LogOut,
  MapPin,
  Users,
  ArrowRight,
} from "lucide-react";

export default function PerfilUsuarioPage() {
  const { user, isLoaded } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );

  const userEmail = user?.primaryEmailAddress?.emailAddress;
  const misReservas = useQuery(
    api.reservas.listarPorCliente,
    usuarioConvex?._id || userEmail
      ? {
          clienteId: usuarioConvex?._id,
          correo: userEmail,
        }
      : "skip"
  );

  const misFavoritos = useQuery(
    api.favoritos.listarPorUsuario,
    usuarioConvex?._id ? { usuarioId: usuarioConvex._id } : "skip"
  );

  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [mensajeFoto, setMensajeFoto] = useState<string | null>(null);
  const [tabReservas, setTabReservas] = useState<"activas" | "todas">("activas");

  const handleSubirFoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setSubiendoFoto(true);
    setMensajeFoto(null);
    try {
      await user.setProfileImage({ file });
      setMensajeFoto("¡Foto de perfil actualizada correctamente!");
    } catch (err: unknown) {
      console.error("Error al actualizar la foto:", err);
      const msg = err instanceof Error ? err.message : "Error al subir la imagen";
      setMensajeFoto(`Error: ${msg}`);
    } finally {
      setSubiendoFoto(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-400">
        <p className="text-sm">Cargando perfil de usuario...</p>
      </div>
    );
  }

  const fechaRegistro = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("es-MX", {
        month: "long",
        year: "numeric",
      })
    : "Reciente";

  const listaReservas = misReservas || [];
  const listaFavoritos = misFavoritos || [];

  // Calcular reservaciones activas (pendiente o confirmada)
  const reservasActivas = listaReservas.filter(
    (r: Record<string, unknown> & { estado: string }) => r.estado === "pendiente" || r.estado === "confirmada"
  );

  const reservasAMostrar =
    tabReservas === "activas" ? reservasActivas : listaReservas;

  return (
    <div className="space-y-8 max-w-5xl mx-auto px-4 py-6">
      {/* Título de Sección */}
      <div className="border-b border-gray-200 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Perfil de Usuario
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Gestiona la información de tu cuenta, tus favoritos y reservaciones guardadas.
          </p>
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider bg-emerald-100 text-[#006847] px-3 py-1 rounded-none border border-emerald-300">
          Cuenta Activa
        </span>
      </div>

      {/* Banner de Registro B2B / Estado de Solicitud si existe */}
      {usuarioConvex?.solicitudFranquicia && (
        <div
          className={`p-6 border rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            usuarioConvex.solicitudFranquicia.estatus === "aprobada"
              ? "bg-emerald-50 border-emerald-200 text-emerald-950"
              : usuarioConvex.solicitudFranquicia.estatus === "rechazada"
              ? "bg-red-50 border-red-200 text-red-950"
              : "bg-amber-50 border-amber-200 text-amber-950"
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`p-3 rounded-none mt-0.5 ${
                usuarioConvex.solicitudFranquicia.estatus === "aprobada"
                  ? "bg-emerald-600 text-white"
                  : usuarioConvex.solicitudFranquicia.estatus === "rechazada"
                  ? "bg-red-600 text-white"
                  : "bg-amber-600 text-white"
              }`}
            >
              <Store className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                Registro de Restaurante / Franquicia
              </span>
              <h3 className="text-lg font-bold">
                {usuarioConvex.solicitudFranquicia.nombre}
              </h3>
              <p className="text-xs leading-relaxed opacity-90">
                {usuarioConvex.solicitudFranquicia.estatus === "aprobada"
                  ? "¡Felicidades! Tu registro de franquicia ha sido aprobado. Tienes acceso completo al panel de control de tus sucursales."
                  : usuarioConvex.solicitudFranquicia.estatus === "rechazada"
                  ? "Tu solicitud de registro ha sido evaluada y declinada por nuestro equipo de soporte."
                  : "Tu solicitud ha sido recibida correctamente y está en proceso de revisión por nuestro equipo administrativo."}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-1 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200">
            <span
              className={`text-xs font-bold uppercase px-3 py-1 rounded-none border flex items-center gap-1.5 ${
                usuarioConvex.solicitudFranquicia.estatus === "aprobada"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                  : usuarioConvex.solicitudFranquicia.estatus === "rechazada"
                  ? "bg-red-100 text-red-800 border-red-300"
                  : "bg-amber-100 text-amber-800 border-amber-300"
              }`}
            >
              {usuarioConvex.solicitudFranquicia.estatus === "aprobada" && (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              {usuarioConvex.solicitudFranquicia.estatus === "pendiente" && (
                <Clock className="w-3.5 h-3.5" />
              )}
              {usuarioConvex.solicitudFranquicia.estatus === "rechazada" && (
                <AlertCircle className="w-3.5 h-3.5" />
              )}
              {usuarioConvex.solicitudFranquicia.estatus}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Plan {usuarioConvex.solicitudFranquicia.plan}
            </span>
          </div>
        </div>
      )}

      {/* Sección Cambiar Foto de Perfil */}
      <div className="bg-white border border-gray-200 p-6 rounded-none flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="relative">
            {user?.imageUrl ? (
              // eslint-disable-next-next/no-img-element
              <img
                src={user.imageUrl}
                alt={user.fullName || "Avatar"}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#006847] shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#006847] text-white flex items-center justify-center font-bold text-2xl border-2 border-white shadow-sm">
                {user?.firstName?.charAt(0) || "U"}
              </div>
            )}
            <div className="absolute bottom-0 right-0 bg-[#006847] text-white p-1.5 rounded-full border-2 border-white">
              <Camera className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">Foto de Perfil</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Sube una nueva fotografía para personalizar tu cuenta en la plataforma.
            </p>
            {mensajeFoto && (
              <p
                className={`text-xs mt-1 font-semibold ${
                  mensajeFoto.startsWith("Error")
                    ? "text-red-600"
                    : "text-emerald-700"
                }`}
              >
                {mensajeFoto}
              </p>
            )}
          </div>
        </div>

        <label className="relative cursor-pointer bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-5 py-2.5 rounded-none transition-colors inline-flex items-center gap-2">
          {subiendoFoto ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Subiendo...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              <span>Cambiar Fotografía</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleSubirFoto}
            disabled={subiendoFoto}
            className="sr-only"
          />
        </label>
      </div>

      {/* Tarjetas de Métricas / Estadísticas (Reservas Activas & Restaurantes Favoritos) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gray-50 border border-gray-200 p-5 rounded-none flex items-center gap-4">
          <div className="w-12 h-12 bg-[#006847]/10 text-[#006847] flex items-center justify-center rounded-none font-bold">
            <Utensils className="w-6 h-6" />
          </div>
          <div>
            <p className="text-3xl font-black text-gray-900">
              {reservasActivas.length}
            </p>
            <p className="text-xs text-gray-600 font-bold uppercase tracking-wider">
              Reservas Activas
            </p>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 p-5 rounded-none flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 text-[#da3743] flex items-center justify-center rounded-none font-bold">
            <Heart className="w-6 h-6 fill-[#da3743]" />
          </div>
          <div>
            <p className="text-3xl font-black text-gray-900">
              {listaFavoritos.length}
            </p>
            <p className="text-xs text-gray-600 font-bold uppercase tracking-wider">
              Restaurantes Favoritos
            </p>
          </div>
        </div>
      </div>

      {/* SECCIÓN RESTAURANTES FAVORITOS GUARDADOS */}
      <div className="bg-white border border-gray-200 p-6 rounded-none space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#da3743] fill-[#da3743]" />
            Mis Restaurantes Favoritos Guardados
          </h3>
          <span className="text-xs text-gray-400 font-medium">
            {listaFavoritos.length} {listaFavoritos.length === 1 ? "guardado" : "guardados"}
          </span>
        </div>

        {listaFavoritos.length === 0 ? (
          <div className="p-8 border border-dashed border-gray-200 rounded-none text-center space-y-3">
            <Heart className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="font-bold text-gray-700 text-sm">No has guardado restaurantes favoritos aún</p>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Guarda tus lugares preferidos haciendo clic en el botón &quot;Guardar en Favoritos&quot; en la página de cualquier restaurante.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-none transition-all mt-2"
            >
              <span>Explorar Restaurantes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {listaFavoritos.map((fav) => {
              const r = fav.sucursal;
              if (!r) return null;
              const linkUrl = `/region/${r.estado}/${r.ciudad}/restaurante/${r._id}`;

              return (
                <Link
                  key={fav._id}
                  href={linkUrl}
                  className="group border border-gray-200 rounded-none p-4 bg-gray-50/50 hover:border-[#da3743] transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#006847] uppercase">
                        {r.tipoDeComida}
                      </span>
                      <Heart className="w-4 h-4 text-[#da3743] fill-[#da3743]" />
                    </div>
                    <h4 className="font-extrabold text-gray-900 text-sm group-hover:text-[#da3743] transition-colors">
                      {r.nombre}
                    </h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                      <span>{r.ciudad}, {r.estado}</span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-xs font-bold text-[#006847]">
                    <span>Ver Menú y Reservar</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* SECCIÓN HISTORIAL Y DETALLE DE MIS RESERVACIONES REALES */}
      <div className="bg-white border border-gray-200 p-6 rounded-none space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#006847]" />
            Mis Reservaciones
          </h3>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setTabReservas("activas")}
              className={`px-3 py-1.5 font-bold transition-all cursor-pointer ${
                tabReservas === "activas"
                  ? "bg-[#006847] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Activas ({reservasActivas.length})
            </button>
            <button
              onClick={() => setTabReservas("todas")}
              className={`px-3 py-1.5 font-bold transition-all cursor-pointer ${
                tabReservas === "todas"
                  ? "bg-[#006847] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Historial Completo ({listaReservas.length})
            </button>
          </div>
        </div>

        {reservasAMostrar.length === 0 ? (
          <div className="p-8 border border-dashed border-gray-200 rounded-none text-center space-y-3">
            <Utensils className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="font-bold text-gray-700 text-sm">
              {tabReservas === "activas"
                ? "No tienes reservaciones activas en este momento"
                : "No tienes reservaciones registradas aún"}
            </p>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Explora restaurantes en tu ciudad y haz tu reservación con confirmación instantánea.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-none transition-all mt-2"
            >
              <span>Explorar Restaurantes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reservasAMostrar.map((reserva: Record<string, unknown> & { _id: string; fecha: number; estado: string; sucursalNombre?: string; hora?: string; numeroPersonas?: number; mesaNombre?: string; direccion?: string }) => {
              const fechaObj = new Date(reserva.fecha);
              const fechaLegible = fechaObj.toLocaleDateString("es-MX", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              });

              return (
                <div
                  key={reserva._id}
                  className="border border-gray-200 rounded-none p-4 space-y-3 bg-gray-50/50 hover:border-[#006847] transition-all"
                >
                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-[#006847] tracking-wider block">
                        #{reserva._id.slice(-6).toUpperCase()}
                      </span>
                      <h4 className="font-extrabold text-gray-900 text-sm">
                        {reserva.sucursalNombre || "Restaurante"}
                      </h4>
                    </div>

                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 border rounded-none ${
                        reserva.estado === "confirmada"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : reserva.estado === "completada"
                          ? "bg-blue-100 text-blue-800 border-blue-300"
                          : reserva.estado === "cancelada"
                          ? "bg-red-100 text-red-800 border-red-300"
                          : "bg-amber-100 text-amber-800 border-amber-300"
                      }`}
                    >
                      {reserva.estado}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>{fechaLegible}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>{reserva.hora || "Turno asignado"}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-gray-400" />
                      <span>{reserva.numeroPersonas} comensales</span>
                    </div>

                    {reserva.mesaNombre && (
                      <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                        <Utensils className="w-3.5 h-3.5" />
                        <span>{reserva.mesaNombre}</span>
                      </div>
                    )}
                  </div>

                  {reserva.direccion && (
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-400 border-t border-gray-200 pt-2">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">{reserva.direccion}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Información del Usuario */}
      <div className="bg-white border border-gray-200 p-6 rounded-none space-y-6 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
          <User className="w-4 h-4 text-[#006847]" />
          Datos Personales
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Nombre Completo
            </label>
            <p className="text-sm font-semibold text-gray-900 bg-gray-50 p-3 border border-gray-200">
              {user?.fullName || "No especificado"}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Mail className="w-3 h-3 text-gray-400" />
              Correo Electrónico
            </label>
            <p className="text-sm font-semibold text-gray-900 bg-gray-50 p-3 border border-gray-200">
              {user?.primaryEmailAddress?.emailAddress || "No verificado"}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Phone className="w-3 h-3 text-gray-400" />
              Teléfono de Contacto
            </label>
            <p className="text-sm font-semibold text-gray-900 bg-gray-50 p-3 border border-gray-200">
              {user?.primaryPhoneNumber?.phoneNumber || "Sin teléfono registrado"}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              Miembro desde
            </label>
            <p className="text-sm font-semibold text-gray-900 bg-gray-50 p-3 border border-gray-200">
              {fechaRegistro}
            </p>
          </div>
        </div>
      </div>

      {/* Seguridad y Opciones */}
      <div className="bg-emerald-50/60 border border-emerald-200 p-6 rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#006847] text-white rounded-none">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">Seguridad de la Cuenta</h4>
            <p className="text-xs text-gray-600">
              Tu autenticación está protegida de forma segura con Clerk.
            </p>
          </div>
        </div>

        <Link
          href="/usuario/configuracion"
          className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-5 py-2.5 rounded-none transition-colors whitespace-nowrap"
        >
          Editar Configuración
        </Link>
      </div>

      {/* Cerrar Sesión */}
      <div className="bg-red-50/60 border border-red-200 p-6 rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-600 text-white rounded-none">
            <LogOut className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-red-950">Cerrar Sesión</h4>
            <p className="text-xs text-red-700">
              Finaliza de forma segura tu sesión activa en la plataforma.
            </p>
          </div>
        </div>

        <SignOutButton redirectUrl="/">
          <button className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-5 py-2.5 rounded-none transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm cursor-pointer">
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}
