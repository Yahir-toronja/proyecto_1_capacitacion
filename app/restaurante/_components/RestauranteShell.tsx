"use client";

import { useUser, UserButton, SignIn, useClerk } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Menu,
  X,
  ArrowLeft,
  UtensilsCrossed,
  CalendarCheck,
  Utensils,
  Users,
  BookOpen,
  BarChart3,
  ChevronRight,
  LayoutGrid,
} from "lucide-react";
import { useState, useEffect } from "react";

export default function RestauranteShell({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const asegurarUsuarioMut = useMutation(api.usuarios.asegurarUsuario);

  useEffect(() => {
    if (user?.id && user?.primaryEmailAddress?.emailAddress) {
      asegurarUsuarioMut({
        idClerk: user.id,
        nombre: user.fullName || user.firstName || "Colaborador",
        email: user.primaryEmailAddress.emailAddress,
        telefono: user.primaryPhoneNumber?.phoneNumber,
      }).catch((err) => console.error("Error al asegurar usuario de staff:", err));
    }
  }, [user?.id, user?.primaryEmailAddress?.emailAddress, asegurarUsuarioMut]);

  const usuarioConvex = useQuery(
    api.usuarios.obtenerUsuarioPorClerk,
    user?.id ? { idClerk: user.id } : "skip"
  );
  const datosRed = useQuery(api.admin.obtenerResumenSoporte);
  const pathname = usePathname();
  const { signOut } = useClerk();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const esSocioRestaurante = Boolean(usuarioConvex?.esPersonalRestaurante);
  const rol = usuarioConvex?.rolRestaurante || "dueno_franquicia";
  const franquicia = usuarioConvex?.personal?.franquicia;

  const misSucursales =
    datosRed?.sucursales.filter((s) => s.franquiciaId === franquicia?._id) || [];

  const targetSucursalId = usuarioConvex?.personal?.sucursalId || misSucursales[0]?._id;

  // Detección de ruta dedicada por sucursal /restaurante/sucursales/[sucursalId]
  const matchSucursal = pathname.match(/\/restaurante\/sucursales\/([^\/]+)/);
  const sucursalIdPath = matchSucursal && matchSucursal[1] !== "new" ? matchSucursal[1] : null;
  const activeBranchId = sucursalIdPath || (rol !== "dueno_franquicia" ? targetSucursalId : null);

  const sucursalDedicadaObj = activeBranchId
    ? misSucursales.find((s) => s._id === activeBranchId)
    : null;

  // En el nivel Franquicia mostramos los módulos corporativos de la marca (para dueño).
  // En el nivel Sucursal u Operativos (o si el rol es staff/encargado) mostramos los módulos de sucursal.
  const navItems = activeBranchId
    ? [
        {
          name: "Dashboard Sucursal",
          href: `/restaurante/sucursales/${activeBranchId}`,
          icon: LayoutDashboard,
        },
        {
          name: "Mesas y Aforo",
          href: `/restaurante/sucursales/${activeBranchId}/mesas`,
          icon: LayoutGrid,
        },
        {
          name: "Comandas POS",
          href: `/restaurante/sucursales/${activeBranchId}/pedidos`,
          icon: Utensils,
        },
        {
          name: "Reservaciones",
          href: `/restaurante/sucursales/${activeBranchId}/reservas`,
          icon: CalendarCheck,
        },
        ...(rol !== "staff"
          ? [
              {
                name: "Equipo Staff",
                href: `/restaurante/sucursales/${activeBranchId}/equipo`,
                icon: Users,
              },
            ]
          : []),
      ]
    : [
        {
          name: "Inicio y Dashboard",
          href: "/restaurante",
          icon: LayoutDashboard,
        },
        {
          name: "Mis Sucursales",
          href: "/restaurante/sucursales",
          icon: Store,
        },
        {
          name: "Menú Corporativo",
          href: "/restaurante/menu",
          icon: BookOpen,
        },
        {
          name: "Equipo y Staff",
          href: "/restaurante/equipo",
          icon: Users,
        },
        {
          name: "Reportes y Ventas",
          href: "/restaurante/reportes",
          icon: BarChart3,
        },
      ];

  // 1. Cargando datos
  if (!isLoaded || (user && usuarioConvex === undefined)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-slate-500 text-sm">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#006847] border-t-transparent rounded-full animate-spin"></div>
          <p className="font-medium text-slate-700">Verificando acceso a RestoCloud Socio...</p>
        </div>
      </div>
    );
  }

  // 2. No ha iniciado sesión en Clerk
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-slate-800">
        <div className="mb-6 text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="bg-[#006847] text-white font-black px-4 py-2 text-xl tracking-tight select-none rounded-md shadow-sm">
              RestoCloud
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-[#006847] bg-[#006847]/10 px-2.5 py-1 rounded border border-[#006847]/20">
              Para Restaurantes
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Portal de Restaurante</h1>
          <p className="text-xs text-slate-500">Ingresa tus credenciales de socio para acceder a tu panel de control</p>
        </div>

        <SignIn
          routing="hash"
          fallbackRedirectUrl="/restaurante"
          signUpUrl="/unete/registro"
          appearance={{
            elements: {
              card: "bg-white border border-slate-200 shadow-xl rounded-2xl p-6",
              headerTitle: "text-slate-900 font-bold text-lg",
              headerSubtitle: "text-slate-500 text-xs",
              socialButtonsBlockButton: "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100",
              formButtonPrimary: "bg-[#006847] hover:bg-[#005137] text-white font-bold rounded-lg transition-colors shadow-sm",
              footerActionLink: "text-[#da3743] hover:underline font-bold",
              formFieldLabel: "text-slate-700 text-xs font-semibold",
              formFieldInput: "bg-white border-slate-300 text-slate-900 focus:border-[#006847] focus:ring-[#006847]",
              identityPreviewText: "text-slate-700 font-medium",
              identityPreviewEditButtonIcon: "text-[#006847]",
              footer: "border-slate-100",
            },
          }}
        />

        <div className="mt-8 text-center">
          <Link href="/unete" className="text-xs font-semibold text-slate-500 hover:text-[#006847] transition-colors">
            ← Volver a RestoCloud Empresas
          </Link>
        </div>
      </div>
    );
  }

  // 3. Usuario no socio
  if (!esSocioRestaurante) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-slate-800">
        <div className="mb-6 text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="bg-[#006847] text-white font-black px-4 py-2 text-xl tracking-tight select-none rounded-md shadow-sm">
              RestoCloud
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-[#006847] bg-[#006847]/10 px-2.5 py-1 rounded border border-[#006847]/20">
              Para Restaurantes
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Portal de Restaurante</h1>
          <p className="text-xs text-slate-500">Ingresa tus credenciales de socio para acceder a tu panel de control</p>
        </div>

        <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-8 max-w-md w-full text-center space-y-6">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-2">
              <UserButton appearance={{ elements: { userButtonTrigger: "w-12 h-12" } }} />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Hola, {user?.firstName || "Comensal"}</h2>
            <p className="text-sm text-slate-500 leading-relaxed px-4">
              Actualmente estás usando tu cuenta personal (<span className="font-semibold text-slate-700">{user?.primaryEmailAddress?.emailAddress}</span>).
            </p>
            <p className="text-sm text-slate-500 leading-relaxed px-4">
              Para entrar al panel operativo, necesitas iniciar sesión con una cuenta de Staff o Administrador de Restaurante.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100">
            {usuarioConvex?.rolGlobal === "admin_sistema" || usuarioConvex?.rolGlobal === "soporte" ? (
              <Link href="/admin" className="block w-full bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-3 rounded-lg transition-colors shadow-sm text-sm">
                Ir al Panel Global (Admin)
              </Link>
            ) : null}

            <button 
              onClick={async () => {
                if (user?.id && user?.primaryEmailAddress?.emailAddress) {
                  try {
                    await asegurarUsuarioMut({
                      idClerk: user.id,
                      nombre: user.fullName || user.firstName || "Colaborador",
                      email: user.primaryEmailAddress.emailAddress,
                      telefono: user.primaryPhoneNumber?.phoneNumber,
                    });
                    window.location.reload();
                  } catch (e) {
                    console.error(e);
                  }
                }
              }}
              className="w-full bg-[#006847] hover:bg-[#005137] text-white font-bold px-4 py-3 rounded-xl transition-all shadow-xs text-sm cursor-pointer"
            >
              🔄 Verificar Mis Permisos de Staff
            </button>

            <button 
              onClick={() => signOut({ redirectUrl: '/restaurante' })}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl transition-colors text-xs cursor-pointer"
            >
              Cerrar Sesión / Usar Otro Correo
            </button>
            
            <Link href="/unete" className="block w-full bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold px-4 py-3 rounded-lg transition-colors border border-slate-200 text-sm">
              Registrar mi restaurante
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-[#006847] transition-colors">
            ← Volver al Portal de Comensales
          </Link>
        </div>
      </div>
    );
  }

  // 4. Usuario Autorizado
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans flex overflow-hidden">
      {/* Sidebar Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Fija con Identidad de Marca Verde, Rojo y Blanco */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#004d34] text-white transform transition-transform duration-300 ease-in-out flex flex-col border-r border-[#003824] ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6 flex items-center justify-between border-b border-[#003824]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white text-[#006847] rounded-xl flex items-center justify-center font-bold shadow-sm">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white block">RestoCloud</span>
              <span className="text-[10px] text-emerald-200 font-bold uppercase tracking-wider block">Panel Restaurante</span>
            </div>
          </div>
          <button className="lg:hidden text-white/70 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Banner de Nivel en Sidebar */}
        <div className="p-3.5 mx-4 my-4 bg-[#003824] border border-white/10 rounded-xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-emerald-200 font-medium">
              {sucursalIdPath ? "Sucursal Activa" : "Nivel Franquicia"}
            </span>
            <span className="font-bold text-white bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[10px] uppercase">
              {franquicia?.plan || "Básico"}
            </span>
          </div>

          <p className="text-sm font-bold text-white truncate">
            {sucursalDedicadaObj ? sucursalDedicadaObj.nombre : franquicia?.nombre || "Mi Negocio"}
          </p>

          {sucursalIdPath && rol === "dueno_franquicia" && (
            <div className="pt-1.5 border-t border-white/10">
              <Link
                href="/restaurante"
                className="text-[11px] font-bold text-emerald-300 hover:text-white flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Volver a Franquicia</span>
              </Link>
            </div>
          )}
        </div>

        {/* Menú de Navegación Principal */}
        <div className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive 
                    ? "bg-white text-[#006847] shadow-sm" 
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className={`w-4 h-4 ${isActive ? "text-[#006847]" : "text-emerald-200"}`} />
                {item.name}
              </Link>
            );
          })}

          {/* Accesos Directos a Sucursales desde Nivel Franquicia */}
          {!sucursalIdPath && misSucursales.length > 0 && (
            <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
              <div className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider mb-2 px-2 flex items-center justify-between">
                <span>Sucursales en Vivo</span>
                <span className="text-[10px] font-bold text-white bg-white/10 px-1.5 py-0.5 rounded">{misSucursales.length}</span>
              </div>
              {misSucursales.map((s) => (
                <Link
                  key={s._id}
                  href={`/restaurante/sucursales/${s._id}`}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white transition-colors group"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Store className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span className="truncate">{s.nombre}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#003824] space-y-3">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-emerald-300" />
            Volver a Portal General
          </Link>
          
          <div className="bg-[#003824] rounded-xl p-2.5 flex items-center gap-3 border border-white/10">
            <UserButton appearance={{ elements: { avatarBox: "w-7 h-7" } }} />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-white truncate">
                {user?.fullName || "Socio Restaurante"}
              </span>
              <span className="text-[10px] text-emerald-200 capitalize truncate font-medium">
                {usuarioConvex?.rolRestaurante?.replace("_", " ") || "Dueño de Negocio"}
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
              RestoCloud Socio
            </h1>
            <div className="hidden lg:flex items-center text-sm font-medium text-slate-500">
              Portal Restaurante
              <span className="mx-2">/</span>
              <span className="text-slate-900 font-bold capitalize">
                {navItems.find(i => i.href === pathname)?.name || "Panel"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-[#006847] text-xs font-bold px-3 py-1 rounded-full border border-emerald-200 uppercase">
              <span className="w-2 h-2 rounded-full bg-[#006847] animate-pulse"></span>
              {sucursalDedicadaObj ? ` ${sucursalDedicadaObj.nombre}` : "Franquicia Global"}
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
