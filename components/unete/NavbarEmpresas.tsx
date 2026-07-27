"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Store } from "lucide-react";

const enlaces = [
  { label: "Principal", href: "/unete" },
  { label: "Precios", href: "/unete/precios" },
  { label: "Registro", href: "/unete/registro" },
];

export function NavbarEmpresas() {
  const ruta = usePathname();
  const { user, isLoaded } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );

  const esPersonalRestaurante = usuarioConvex?.esPersonalRestaurante;

  return (
    <header className="w-full border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link
            href="/unete"
            className="bg-[#006847] text-white font-bold px-4 py-2 text-base tracking-tight select-none"
          >
            RestoCloud
          </Link>
          <span className="hidden sm:block text-xs font-semibold uppercase tracking-widest text-gray-400 border-l border-gray-200 pl-5">
            Para restaurantes
          </span>
        </div>

        {/* Links centrales */}
        <nav className="hidden md:flex items-center gap-6">
          {enlaces.map((e) => (
            <a
              key={e.href}
              href={e.href}
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors font-medium"
            >
              {e.label}
            </a>
          ))}
        </nav>

        {/* Acciones */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-gray-900 transition-colors hidden sm:block mr-2"
          >
            ← Volver a RestoCloud
          </Link>

          {isLoaded && user && esPersonalRestaurante ? (
            <Link
              href="/restaurante"
              className="bg-[#006847] hover:bg-[#005137] text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Store className="w-4 h-4" />
              <span>Ir a mi Restaurante</span>
            </Link>
          ) : (
            <a
              href="/unete/registro"
              className="bg-[#da3743] hover:bg-[#b02a33] text-white text-sm font-semibold px-5 py-2 rounded-sm transition-colors"
            >
              Registrar negocio
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
