import Link from "next/link";

export default function PreciosPage() {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-gray-50 py-24 px-8 border-b border-gray-200">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#da3743] mb-3">
            Planes
          </p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
            Precios sencillos y transparentes
          </h1>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto mb-16">
            Elige el plan que mejor se adapte a las necesidades de tu restaurante. Sin comisiones ocultas ni sorpresas. Todos los precios son mensuales y por sucursal.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {[
              {
                nombre: "Esencial",
                precio: "$899/mes",
                descripcion: "Gestión básica para empezar a recibir reservaciones.",
                features: [
                  "Gestión de reservaciones",
                  "Listado en portal RestoCloud",
                  "Perfiles básicos de clientes",
                  "Soporte por correo electrónico"
                ],
              },
              {
                nombre: "Plataforma",
                precio: "$1,699/mes",
                descripcion: "Para restaurantes que necesitan control total del salón.",
                features: [
                  "Todo lo de Esencial",
                  "Gestión avanzada de mesas y turnos",
                  "Integración con sistemas POS",
                  "Protección contra inasistencias",
                  "Soporte telefónico 24/7",
                ],
                destacado: true,
              },
              {
                nombre: "Premium",
                precio: "$3,499/mes",
                descripcion: "Métricas y marketing para grupos y franquicias.",
                features: [
                  "Todo lo de Plataforma",
                  "Reportes avanzados y métricas",
                  "Campañas de marketing automatizadas",
                  "API personalizada",
                  "Gerente de cuenta dedicado",
                ],
              },
            ].map((plan) => (
              <div
                key={plan.nombre}
                className={`rounded-sm p-8 border ${
                  plan.destacado
                    ? "bg-[#006847] text-white border-[#006847]"
                    : "bg-white border-gray-200 text-gray-900"
                }`}
              >
                <p
                  className={`text-xs font-semibold uppercase tracking-widest mb-3 ${
                    plan.destacado ? "text-white/60" : "text-gray-400"
                  }`}
                >
                  {plan.nombre}
                </p>
                <p className="text-3xl font-extrabold mb-2">{plan.precio}</p>
                <p
                  className={`text-sm mb-6 ${
                    plan.destacado ? "text-white/70" : "text-gray-500"
                  }`}
                >
                  {plan.descripcion}
                </p>
                <ul className="space-y-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <span
                        className={
                          plan.destacado ? "text-white" : "text-[#006847]"
                        }
                      >
                        ✓
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/unete/registro"
                  className={`mt-8 block text-center text-sm font-semibold py-3 rounded-sm transition-colors ${
                    plan.destacado
                      ? "bg-white text-[#006847] hover:bg-gray-100"
                      : "bg-[#da3743] text-white hover:bg-[#b02a33]"
                  }`}
                >
                  Comenzar
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
