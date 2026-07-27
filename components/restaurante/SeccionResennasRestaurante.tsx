"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useUser, SignInButton, SignUpButton } from "@clerk/nextjs";
import { Star, MessageSquare, Plus, CheckCircle2, AlertCircle, X, User, LogIn, UserPlus } from "lucide-react";

interface SeccionResennasRestauranteProps {
  sucursalId?: string;
  nombreSucursal: string;
}

export function SeccionResennasRestaurante({
  sucursalId,
  nombreSucursal,
}: SeccionResennasRestauranteProps) {
  const { user, isLoaded } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );

  const isRealId = sucursalId && sucursalId.length > 10;
  const idConvex = isRealId ? (sucursalId as Id<"sucursales">) : undefined;

  const resennas = useQuery(
    api.resennas.listarPorSucursal,
    idConvex ? { sucursalId: idConvex } : "skip"
  );
  const crearResenna = useMutation(api.resennas.crearResenna);

  // Modal de escribir reseña
  const [modalOpen, setModalOpen] = useState(false);
  const [calificacion, setCalificacion] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comentario, setComentario] = useState("");
  const [nombreForm, setNombreForm] = useState(
    user?.fullName || usuarioConvex?.nombre || ""
  );
  const [guardando, setGuardando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exitoMsg, setExitoMsg] = useState<string | null>(null);

  // Sincronizar nombre cuando carga usuario
  React.useEffect(() => {
    if (user?.fullName || usuarioConvex?.nombre) {
      setNombreForm(user?.fullName || usuarioConvex?.nombre || "");
    }
  }, [user, usuarioConvex]);

  const listaResennas = resennas || [];

  // Calcular promedio
  const promedio =
    listaResennas.length > 0
      ? (
          listaResennas.reduce((acc, r) => acc + r.calificacion, 0) /
          listaResennas.length
        ).toFixed(1)
      : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!idConvex) {
      setErrorMsg("No se encontró una sucursal válida para agregar la reseña.");
      return;
    }
    if (!nombreForm.trim()) {
      setErrorMsg("Ingresa tu nombre para publicar la reseña.");
      return;
    }

    setGuardando(true);
    setErrorMsg(null);

    try {
      await crearResenna({
        sucursalId: idConvex,
        calificacion,
        comentario: comentario.trim() || undefined,
        clienteId: usuarioConvex?._id,
        nombreAnonimo: nombreForm.trim(),
      });

      setExitoMsg("¡Tu reseña ha sido publicada con éxito!");
      setTimeout(() => {
        setModalOpen(false);
        setExitoMsg(null);
        setComentario("");
      }, 1500);
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Error al publicar tu reseña.";
      setErrorMsg(msg);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div id="resennas" className="space-y-6 border-t border-slate-200 pt-8">
      {/* Header Reseñas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-[#006847]" />
            Reseñas y Opiniones de Comensales
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Experiencias reales compartidas por visitantes de {nombreSucursal}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-extrabold px-4 py-2.5 rounded-xl transition-all shadow-2xs flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Escribir una Reseña</span>
        </button>
      </div>

      {/* Tarjeta Resumen Limpia Institucional */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-5">
          <div className="text-center bg-slate-50 border border-slate-200 p-4 rounded-2xl shrink-0 min-w-[90px]">
            <span className="text-4xl font-black text-slate-900 block">
              {promedio || "N/A"}
            </span>
            <div className="flex items-center justify-center gap-0.5 mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    promedio && Number(promedio) >= star
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-extrabold text-slate-900">Calificación</h3>
            <p className="text-xs text-slate-500">
              {listaResennas.length === 0
                ? "Sé el primero en compartir tu experiencia en este establecimiento."
                : `Basado en ${listaResennas.length} ${
                    listaResennas.length === 1 ? "opinión verificada" : "opiniones verificadas"
                  } de comensales.`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="bg-[#da3743] hover:bg-[#b02a33] text-white text-xs font-black px-5 py-3 rounded-2xl shadow-lg transition-all shrink-0 cursor-pointer"
        >
          Calificar Establecimiento
        </button>
      </div>

      {/* Lista de Reseñas Real */}
      {listaResennas.length === 0 ? (
        <div className="p-8 border-2 border-dashed border-slate-200 rounded-3xl text-center space-y-2 text-slate-400 text-xs">
          <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
          <p className="font-bold text-slate-700">Aún no hay reseñas registradas</p>
          
        </div>
      ) : (
        <div className="space-y-3">
          {listaResennas.map((item) => (
            <div
              key={item._id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 text-[#006847] font-extrabold text-xs flex items-center justify-center border border-emerald-200">
                    {item.nombreCliente.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="font-extrabold text-slate-900 text-xs block">
                      {item.nombreCliente}
                    </span>
                    <span className="text-[10px] text-slate-400">Comensal Verificado</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg text-[#006847]">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-extrabold text-xs">{item.calificacion}.0</span>
                </div>
              </div>

              {item.comentario && (
                <p className="text-xs text-slate-700 leading-relaxed pt-1 font-medium">
                  &quot;{item.comentario}&quot;
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal Formulario o Pantalla de Autenticación */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden my-6 border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="bg-[#004d34] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <h3 className="text-base font-extrabold tracking-tight">Escribir una Reseña</h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!user ? (
              /* PANTALLA DE INICIO DE SESIÓN / CREACIÓN DE CUENTA CUANDO NO ESTÁ AUTENTICADO */
              <div className="p-8 text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-[#006847] flex items-center justify-center mx-auto shadow-sm">
                  <User className="w-7 h-7" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    Inicia sesión para publicar tu reseña
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                    Para asegurar opiniones 100% reales y verificadas de comensales, necesitas ingresar a tu cuenta.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <SignInButton mode="modal">
                    <button className="w-full py-3.5 bg-[#006847] hover:bg-[#005137] text-white font-extrabold text-xs rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer">
                      <LogIn className="w-4 h-4" />
                      <span>Iniciar Sesión</span>
                    </button>
                  </SignInButton>

                  <SignUpButton mode="modal">
                    <button className="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs rounded-2xl border border-slate-300 transition-all flex items-center justify-center gap-2 cursor-pointer">
                      <UserPlus className="w-4 h-4 text-[#006847]" />
                      <span>Crear Cuenta Nueva</span>
                    </button>
                  </SignUpButton>
                </div>

                <p className="text-[11px] text-slate-400">
                  Solo toma unos segundos e inicio de sesión rápido disponible.
                </p>
              </div>
            ) : (
              /* FORMULARIO DE RESEÑA CUANDO SÍ ESTÁ INICIADA LA SESIÓN */
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {errorMsg && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {exitoMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-[#006847]" />
                    <span>{exitoMsg}</span>
                  </div>
                )}

                {/* Selector Interactivo de Estrellas */}
                <div className="text-center space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-800">
                    ¿Cómo calificas tu experiencia?
                  </label>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setCalificacion(star)}
                        className="p-1 transition-transform hover:scale-125 cursor-pointer"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            (hoverRating || calificacion) >= star
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-extrabold text-amber-600 block">
                    {calificacion === 5 && "¡Excelente! (5 Estrellas)"}
                    {calificacion === 4 && "Muy Bueno (4 Estrellas)"}
                    {calificacion === 3 && "Aceptable (3 Estrellas)"}
                    {calificacion === 2 && "Regular (2 Estrellas)"}
                    {calificacion === 1 && "Deficiente (1 Estrella)"}
                  </span>
                </div>

                {/* Nombre */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#006847]" />
                    Tu Nombre Completo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Sofía Garza"
                    value={nombreForm}
                    onChange={(e) => setNombreForm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847]"
                  />
                </div>

                {/* Comentario */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tu Opinión / Comentario (Opcional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Escribe detalles sobre la comida, el servicio o el ambiente..."
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#006847]"
                  />
                </div>

                {/* Botón Publicar */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={guardando}
                    className="w-full py-3.5 bg-[#006847] hover:bg-[#005137] text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {guardando ? (
                      <span>Publicando...</span>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Publicar Reseña</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
