"use client";

import Link from "next/link";
import { Bookmark, MapPin, Star, Utensils, Heart } from "lucide-react";

interface Favorito {
  id: string;
  nombre: string;
  ciudad: string;
  tipoDeComida: string;
  foto?: string;
}

export default function ListaUsuarioPage() {
  const favoritos: Favorito[] = [];

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="border-b border-gray-200 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Mi Lista de Favoritos
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Restaurantes que has guardado para visitar o pedir más tarde.
          </p>
        </div>
        <span className="text-xs font-semibold bg-red-50 text-[#da3743] px-3 py-1 rounded-none border border-red-200">
          {favoritos.length} Guardados
        </span>
      </div>

      {favoritos.length === 0 ? (
        <div className="bg-gray-50 border border-dashed border-gray-300 p-12 text-center rounded-none space-y-4">
          <div className="w-12 h-12 bg-red-50 text-[#da3743] rounded-full flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-bold text-gray-900">
              Aún no tienes restaurantes en tu lista
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Guarda tus lugares favoritos haciendo clic en el icono de corazón en la ficha de cada restaurante.
            </p>
          </div>
          <Link
            href="/"
            className="inline-block bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-6 py-2.5 rounded-none transition-colors"
          >
            Descubrir Restaurantes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {favoritos.map((item: Favorito, idx: number) => (
            <div
              key={idx}
              className="border border-gray-200 bg-white rounded-none overflow-hidden hover:shadow-md transition-shadow group"
            >
              <div className="h-36 bg-gray-100 relative">
                {/* eslint-disable-next-next/no-img-element */}
                <img
                  src={item.foto || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600"}
                  alt={item.nombre}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button className="absolute top-3 right-3 bg-white/90 p-1.5 text-[#da3743] hover:bg-white transition-colors">
                  <Heart className="w-4 h-4 fill-current" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                <h4 className="font-bold text-gray-900 text-sm">{item.nombre}</h4>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  {item.ciudad}
                </p>
                <div className="pt-2 flex items-center justify-between border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-700">{item.tipoDeComida}</span>
                  <Link
                    href={`/restaurante/${item.id}`}
                    className="text-xs font-bold text-[#006847] hover:underline"
                  >
                    Ver detalles →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
