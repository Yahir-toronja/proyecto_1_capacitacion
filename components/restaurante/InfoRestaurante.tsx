"use client";

import * as React from "react";
import { Star, MapPin, Heart } from "lucide-react";
import { SucursalMock } from "@/lib/mock-data";
import { useUser, SignInButton } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface InfoRestauranteProps {
  restaurante: SucursalMock;
}

export function InfoRestaurante({ restaurante }: InfoRestauranteProps) {
  const { user } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );

  const isRealConvexId = restaurante._id && restaurante._id.length > 10;
  const sucursalId = isRealConvexId ? (restaurante._id as Id<"sucursales">) : undefined;

  const esFav = useQuery(
    api.favoritos.esFavorito,
    usuarioConvex?._id && sucursalId
      ? {
          usuarioId: usuarioConvex._id,
          sucursalId,
        }
      : "skip"
  );

  const toggleFavMutation = useMutation(api.favoritos.toggleFavorito);
  const [procesandoFav, setProcesandoFav] = React.useState(false);

  async function handleToggleFavorito() {
    if (!usuarioConvex?._id || !sucursalId) return;
    setProcesandoFav(true);
    try {
      await toggleFavMutation({
        usuarioId: usuarioConvex._id,
        sucursalId,
      });
    } catch (e) {
      console.error("Error al actualizar favoritos:", e);
    } finally {
      setProcesandoFav(false);
    }
  }

  const totalResennasCount = (restaurante as unknown as { totalResennas?: number }).totalResennas;

  return (
    <div className="space-y-6">
      {/* Nombre & Botón de Guardar Favoritos */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">
            {restaurante.nombre}
          </h1>

          {/* Calificación y meta */}
          <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 flex-wrap">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
              {restaurante.calificacion ? (
                <>
                  <span className="font-bold text-gray-900">
                    {restaurante.calificacion}
                  </span>
                  <span className="text-gray-900">
                    ({totalResennasCount ?? 1} {totalResennasCount === 1 ? "reseña" : "reseñas"})
                  </span>
                </>
              ) : (
                <span className="text-gray-900 text-xs font-semibold px-2 py-0.5 rounded">
                  Nuevo (Sin reseñas aún)
                </span>
              )}
            </div>
            <span className="text-gray-300">•</span>
            <span>{restaurante.tipoDeComida}</span>
            <span className="text-gray-300">•</span>
            <span className="font-semibold">{restaurante.precios || "$$"}</span>
          </div>

          {/* Ubicación */}
          <div className="flex items-center gap-1.5 mt-1.5 text-sm text-gray-500">
            <MapPin className="w-3.5 h-3.5 text-[#006847]" />
            <span>{restaurante.ciudad}, {restaurante.estado}</span>
          </div>
        </div>

        {/* Botón de Guardar en Favoritos */}
        {user ? (
          <button
            type="button"
            disabled={procesandoFav}
            onClick={handleToggleFavorito}
            className={`inline-flex items-center gap-2 text-xs font-extrabold px-4 py-2.5 rounded-2xl border transition-all shadow-2xs cursor-pointer shrink-0 ${
              esFav
                ? "bg-red-50 border-red-200 text-[#da3743]"
                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform ${
                esFav ? "fill-[#da3743] text-[#da3743] scale-110" : "text-slate-400"
              }`}
            />
            <span>{esFav ? "Guardado en Favoritos" : "Guardar en Favoritos"}</span>
          </button>
        ) : (
          <SignInButton mode="modal">
            <button
              type="button"
              className="inline-flex items-center gap-2 text-xs font-extrabold px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-all shadow-2xs cursor-pointer shrink-0"
            >
              <Heart className="w-4 h-4 text-slate-400" />
              <span>Guardar en Favoritos</span>
            </button>
          </SignInButton>
        )}
      </div>
    </div>
  );
}
