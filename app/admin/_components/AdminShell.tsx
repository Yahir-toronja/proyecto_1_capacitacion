"use client";

import { useUser, UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileCheck2,
  Users,
  Building2,
  Store,
  Menu,
  X,
  ArrowLeft,
} from "lucide-react";
import { useState, useEffect } from "react";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const esAdmin = usuarioConvex?.rolGlobal === "admin_sistema";
  const esSoporte = usuarioConvex?.rolGlobal === "soporte";
  const esPersonalRestaurante = usuarioConvex?.esPersonalRestaurante;
  const tieneAccesoAdminOps = esAdmin || esSoporte;

  useEffect(() => {
    if (isLoaded) {
      if (!user) {
        router.push("/");
        return;
      }

      if (usuarioConvex !== undefined) {
        if (esPersonalRestaurante && !tieneAccesoAdminOps) {
          router.push("/restaurante");
          return;
        }

        if (!tieneAccesoAdminOps) {
          router.push("/");
          return;
        }

        const esRutaSoloAdmin = pathname === "/admin/dashboard" || pathname === "/admin/roles";
        if (esRutaSoloAdmin && !esAdmin) {
          router.push("/admin");
        }
      }
    }

    const timeoutId = setTimeout(() => {
      if (!isLoaded || !user || usuarioConvex === undefined || (!esAdmin && !esSoporte)) {
        if (esPersonalRestaurante) {
          router.push("/restaurante");
        } else {
          router.push("/");
        }
      }
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [isLoaded, user, usuarioConvex, tieneAccesoAdminOps, esAdmin, esSoporte, esPersonalRestaurante, pathname, router]);

  const navItems = [
    {
      name: "Resumen Panel",
      href: "/admin",
      icon: LayoutDashboard,
      show: true,
    },
    {
      name: "Aprobaciones B2B",
      href: "/admin/dashboard",
      icon: FileCheck2,
      show: esAdmin,
    },
    {
      name: "Directorio de Red",
      href: "/admin/franquicias",
      icon: Store,
      show: esAdmin || esSoporte,
    },
    {
      name: "Usuarios y Roles",
      href: "/admin/roles",
      icon: Users,
      show: esAdmin,
    },
  ];

  // Si está cargando o no se ha validado el permiso, mostramos pantalla de carga mientras redirige o valida
  if (!isLoaded || (user && usuarioConvex === undefined)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-slate-500 text-sm">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <p>Verificando permisos y cargando panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans flex overflow-hidden">
      
      {/* Sidebar Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Fija (Desktop) & Offcanvas (Mobile) */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out flex flex-col ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">RestoCloud Ops</span>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
            Menú Principal
          </div>
          
          {navItems.filter(item => item.show).map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? "bg-emerald-500/10 text-emerald-400" 
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                {item.name}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
            Salir a la App
          </Link>
          
          <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-3">
            <UserButton appearance={{ elements: { avatarBox: "w-8 h-8" } }} />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-white truncate">
                {user?.fullName || "Usuario"}
              </span>
              <span className="text-xs text-slate-400 capitalize truncate">
                {usuarioConvex?.rolGlobal?.replace("_", " ") || "Admin / Personal"}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Topbar Light */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-800 lg:hidden">
              RestoCloud Ops
            </h1>
            <div className="hidden lg:flex items-center text-sm font-medium text-slate-500">
              Panel Administrativo
              <span className="mx-2">/</span>
              <span className="text-slate-900 capitalize">
                {navItems.find(i => i.href === pathname)?.name || "Sección"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-100 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              RestoCloud Ops
            </span>
            <div className="lg:hidden">
              <UserButton />
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
