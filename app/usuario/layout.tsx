"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/compartidos/navbar";
import { Footer } from "@/components/compartidos/footer";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { User, Calendar, Bookmark, Settings, ShieldCheck, Store } from "lucide-react";

export default function UsuarioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );

  const esAdminOps = usuarioConvex?.rolGlobal === "admin_sistema" || usuarioConvex?.rolGlobal === "soporte";
  const esSocioRestaurante = Boolean(usuarioConvex?.esPersonalRestaurante);

  const pestanas = [
    {
      titulo: "Mi Perfil",
      href: "/usuario/perfil",
      icono: User,
      mostrar: true,
    },
    {
      titulo: "Mis Reservas",
      href: "/usuario/reservas",
      icono: Calendar,
      mostrar: true,
    },
    {
      titulo: "Mi Lista",
      href: "/usuario/lista",
      icono: Bookmark,
      mostrar: true,
    },
    {
      titulo: "Configuración",
      href: "/usuario/configuracion",
      icono: Settings,
      mostrar: true,
    },
    {
      titulo: "Mi Restaurante",
      href: "/restaurante",
      icono: Store,
      mostrar: esSocioRestaurante,
    },
    {
      titulo: "Panel Ops",
      href: "/admin",
      icono: ShieldCheck,
      mostrar: esAdminOps,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
      <Navbar />

      {/* Header Banner de Usuario */}
      <div className="bg-[#006847] text-white py-8 px-6 border-b border-emerald-800">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              {user?.imageUrl ? (
                // eslint-disable-next-next/no-img-element
                <img
                  src={user.imageUrl}
                  alt={user.fullName || "Usuario"}
                  className="w-16 h-16 rounded-full border-2 border-white/80 object-cover shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-full border-2 border-white/80 bg-emerald-800 flex items-center justify-center text-xl font-bold">
                  {user?.firstName?.[0] || "U"}
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight">
                  {isLoaded ? (user?.fullName || user?.username || "Usuario") : "Cargando..."}
                </h1>
              </div>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                {user?.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {esSocioRestaurante && (
              <Link
                href="/restaurante"
                className="text-xs font-bold text-amber-300 bg-emerald-900/80 hover:bg-emerald-950 border border-amber-400/40 px-3.5 py-2 rounded-none transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Store className="w-3.5 h-3.5 text-amber-400" />
                Mi Restaurante
              </Link>
            )}

            {esAdminOps && (
              <Link
                href="/admin"
                className="text-xs font-bold text-amber-300 bg-emerald-900/80 hover:bg-emerald-950 border border-amber-400/40 px-3.5 py-2 rounded-none transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Panel Admin
              </Link>
            )}

            <Link
              href="/"
              className="text-xs font-bold text-white bg-[#005137] hover:bg-emerald-900 border border-emerald-600 px-4 py-2 rounded-none transition-colors"
            >
              ← Volver al Inicio
            </Link>
          </div>
        </div>
      </div>

      {/* Navegación por pestañas */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-6">
          <nav className="flex gap-2 overflow-x-auto py-2 scrollbar-none">
            {pestanas
              .filter((p) => p.mostrar)
              .map((tab) => {
                const isActive = pathname === tab.href;
                const Icono = tab.icono;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`flex items-center gap-2 px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors rounded-none border-b-2 ${
                      isActive
                        ? "border-[#006847] text-[#006847] bg-emerald-50/60"
                        : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    <Icono className="w-4 h-4" />
                    <span>{tab.titulo}</span>
                  </Link>
                );
              })}
          </nav>
        </div>
      </div>

      {/* Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        {children}
      </main>

      <Footer />
    </div>
  );
}
