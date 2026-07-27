import { FormularioRestaurante } from "@/components/unete/FormularioRestaurante";
import Image from "next/image";

export default function NuevoRestaurantePage() {
  return (
    <div className="min-h-screen flex">
      {/* Panel izquierdo — Hero oscuro */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-end p-12 overflow-hidden bg-black">
        <Image
          src="https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&auto=format&fit=crop&q=80"
          alt="Chef en cocina"
          fill
          sizes="50vw"
          className="object-cover opacity-50"
          priority
        />
        <div className="relative z-10">
          <div className="w-10 h-1 bg-[#da3743] mb-8" />
          <h1 className="text-5xl font-extrabold text-white leading-tight mb-4">
            Registra tu<br />restaurante<br />hoy mismo
          </h1>
          <p className="text-gray-300 text-lg leading-relaxed max-w-sm">
            Dale a tu negocio la visibilidad que merece. Conecta con miles de comensales desde el primer día.
          </p>
        </div>
      </div>

      {/* Panel derecho — Formulario */}
      <div className="flex-1 overflow-y-auto bg-white flex flex-col justify-center py-12 px-8 sm:px-12 lg:px-16">
        <div className="max-w-md w-full mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Empieza hoy</h2>
            <p className="mt-2 text-sm text-gray-500">
              Un miembro de nuestro equipo se comunicará contigo para activar tu cuenta.
            </p>
          </div>
          <FormularioRestaurante />
        </div>
      </div>
    </div>
  );
}
