import Image from "next/image";
import Link from "next/link";
import {
  CalendarCheck,
  ClipboardList,
  MessageSquare,
  Star,
  Store,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  BellRing,
  MapPin,
} from "lucide-react";

const modulos = [
  {
    icono: CalendarCheck,
    titulo: "Reservaciones",
    descripcion:
      "Los comensales reservan directamente desde la plataforma. Gestiona confirmaciones, cancelaciones y lista de espera desde tu panel sin llamadas ni hojas de papel.",
    detalle: "Vinculadas a mesas específicas de tu sucursal.",
  },
  {
    icono: ClipboardList,
    titulo: "Pedidos en Mesa",
    descripcion:
      "Tus clientes realizan pedidos desde RestoCloud, el staff los recibe en tiempo real y actualiza el estado: recibido, en preparación, listo, entregado.",
    detalle: "Los items se toman directamente de tu menú digital.",
  },
  {
    icono: Store,
    titulo: "Gestión de Sucursales",
    descripcion:
      "Registra cada una de tus sucursales con horarios, tipo de cocina, capacidad, fotos y ubicación en el mapa. Actívalas o pónlas en pausa cuando lo necesites.",
    detalle: "Organización jerárquica: franquicia → sucursales → mesas.",
  },
  {
    icono: MessageSquare,
    titulo: "Chat con Comensales",
    descripcion:
      "Tu staff puede responder preguntas de clientes directamente desde el panel operativo. Cada conversación está vinculada a la sucursal correspondiente.",
    detalle: "Historial de mensajes por cliente y por local.",
  },
  {
    icono: Star,
    titulo: "Reseñas Verificadas",
    descripcion:
      "Solo clientes con reservas o pedidos confirmados pueden dejar reseñas. Calificaciones con comentarios honestos que ayudan a otros comensales a decidir.",
    detalle: "Vinculadas a reserva o pedido específico.",
  },
  {
    icono: BellRing,
    titulo: "Notificaciones Automáticas",
    descripcion:
      "El sistema notifica automáticamente a los clientes cuando su mesa está lista, su reserva fue confirmada o su pedido cambió de estado.",
    detalle: "Sin configuración adicional, funciona desde el primer día.",
  },
];

const planes = [
  {
    nombre: "Básico",
    descripcion: "Para restaurantes pequeños o locales que están empezando a digitalizar sus operaciones.",
    incluye: [
      "1 sucursal registrada",
      "Reservaciones en línea",
      "Panel de mesas",
      "Perfil en el mapa de RestoCloud",
    ],
  },
  {
    nombre: "Profesional",
    destacado: true,
    descripcion: "Para franquicias con múltiples sucursales y staff operativo activo.",
    incluye: [
      "Hasta 5 sucursales",
      "Gestión de pedidos en tiempo real",
      "Chat con comensales",
      "Notificaciones automáticas",
      "Reseñas verificadas",
    ],
  },
  {
    nombre: "Premium",
    descripcion: "Para cadenas o grupos restauranteros con operación a gran escala.",
    incluye: [
      "Sucursales ilimitadas",
      "Acceso a API",
      "Soporte dedicado",
      "Métricas avanzadas por sucursal",
      "Personalización de notificaciones",
    ],
  },
];

export default function UnetePage() {
  return (
    <div className="bg-white font-sans text-slate-900">

      {/* ─── HERO ─── */}
      <section className="relative min-h-[80vh] flex items-end overflow-hidden bg-black">
        <Image
          src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600&auto=format&fit=crop&q=80"
          alt="Interior de restaurante moderno"
          fill
          sizes="100vw"
          className="object-cover opacity-35"
          priority
        />
        <div className="relative z-10 max-w-6xl mx-auto px-8 pb-20 w-full">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
              <MapPin className="w-3.5 h-3.5" />
              Plataforma B2B para restaurantes en México
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tight">
              Administra tus restaurantes desde un solo lugar
            </h1>

            <p className="text-slate-300 text-lg md:text-xl max-w-2xl leading-relaxed">
              RestoCloud conecta a tus comensales con tus mesas. Reservaciones, pedidos, menú digital, reseñas y notificaciones automáticas, todo gestionado por tu equipo en tiempo real.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link
                href="/unete/registro"
                className="inline-flex items-center justify-center gap-2 bg-[#da3743] hover:bg-[#b02a33] text-white font-bold px-8 py-4 text-sm rounded-lg transition-colors shadow-lg"
              >
                <span>Solicitar acceso para mi restaurante</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/unete/precios"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold px-8 py-4 text-sm rounded-lg transition-colors backdrop-blur-sm"
              >
                Ver planes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CÓMO FUNCIONA ─── */}
      <section className="bg-[#006847] py-12 border-b border-emerald-800">
        <div className="max-w-6xl mx-auto px-8">
          <p className="text-center text-white/80 text-sm font-medium mb-8 uppercase tracking-widest">
            Cómo funciona RestoCloud para restaurantes
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center text-white">
            {[
              { num: "1", titulo: "Registras tu negocio", desc: "Completas el formulario con los datos de tu franquicia y sucursales. Nuestro equipo valida la información." },
              { num: "2", titulo: "Activamos tu cuenta", desc: "Te generamos acceso al portal de socios donde gestionas tus sucursales, mesas, menú y staff operativo." },
              { num: "3", titulo: "Los comensales te encuentran", desc: "Tu restaurante aparece en RestoCloud. Tus clientes reservan, piden y dejan reseñas directamente en la plataforma." },
            ].map((paso) => (
              <div key={paso.num} className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white text-[#006847] font-black text-lg flex items-center justify-center shadow">
                  {paso.num}
                </div>
                <h3 className="font-bold text-base">{paso.titulo}</h3>
                <p className="text-white/70 text-sm leading-relaxed max-w-xs">{paso.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── MÓDULOS ─── */}
      <section className="py-24 px-8 max-w-6xl mx-auto">
        <div className="text-center mb-16 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-[#da3743]">Qué incluye la plataforma</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight max-w-2xl mx-auto">
            Módulos operativos que tu equipo usa el primer día
          </h2>
          <p className="text-slate-500 text-base max-w-xl mx-auto">
            No son características genéricas. Son los flujos exactos que necesita un restaurante en operación.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modulos.map((m) => {
            const Icono = m.icono;
            return (
              <div
                key={m.titulo}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-7 hover:shadow-md hover:border-slate-300 transition-all space-y-4 group"
              >
                <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center text-[#006847] shadow-sm border border-slate-100 group-hover:scale-105 transition-transform">
                  <Icono className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{m.titulo}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-3">{m.descripcion}</p>
                  <div className="inline-flex items-center gap-1.5 text-xs text-[#006847] font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                    <CheckCircle2 className="w-3 h-3" />
                    {m.detalle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── CTA FINAL ─── */}
      <section className="bg-slate-950 text-white py-20 px-8 border-t border-slate-900">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            ¿Tu restaurante ya debería estar en RestoCloud?
          </h2>
          <p className="text-slate-400 text-base max-w-xl mx-auto leading-relaxed">
            Completa la solicitud en menos de 5 minutos. Nuestro equipo revisa los datos de tu negocio y activa tu portal de operaciones.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/unete/registro"
              className="inline-flex items-center justify-center gap-2 bg-[#da3743] hover:bg-[#b02a33] text-white font-bold px-8 py-3.5 rounded-xl transition-colors text-sm shadow-md"
            >
              <span>Solicitar Acceso B2B</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/restaurante"
              className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors"
            >
              Log in Dashboard Socio
            </Link>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Verificación de documentos y activación de sucursales por parte del equipo RestoCloud
          </div>
        </div>
      </section>

    </div>
  );
}
