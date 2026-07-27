"use client";

import { useState, useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";

const esquema = z.object({
  nombre: z.string().min(2, "Campo obligatorio"),
  apellidos: z.string().min(2, "Campo obligatorio"),
  correo: z.email("Correo inválido"),
  telefono: z.string().min(8, "Campo obligatorio"),
  nombreRestaurante: z.string().min(2, "Campo obligatorio"),
  funcion: z.string().min(1, "Selecciona una opción"),
  numeroDeSucursales: z.string().min(1, "Selecciona una opción"),
  comoAyudarte: z.string().min(1, "Selecciona una opción"),
});

type ValoresFormulario = z.infer<typeof esquema>;

function Campo({
  etiqueta,
  obligatorio,
  error,
  children,
}: {
  etiqueta: string;
  obligatorio?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm text-gray-700">
        {etiqueta}
        {obligatorio && <span className="text-[#da3743] ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-[#da3743] mt-0.5">{error}</p>}
    </div>
  );
}

const estiloInput =
  "w-full border border-gray-300 focus:border-gray-700 focus:outline-none rounded-sm py-2.5 px-3 text-sm bg-white placeholder:text-gray-400 transition-colors";
const estiloSelect =
  "w-full border border-gray-300 focus:border-gray-700 focus:outline-none rounded-sm py-2.5 px-3 text-sm bg-white text-gray-700 transition-colors appearance-none cursor-pointer";

export function FormularioRestaurante() {
  const [estaEnviando, setEstaEnviando] = useState(false);
  const [exito, setExito] = useState(false);

  const {
    register: registrar,
    handleSubmit: manejarEnvio,
    reset: reiniciar,
    formState: { errors: errores },
  } = useForm<ValoresFormulario>({
    resolver: zodResolver(esquema as unknown as Parameters<typeof zodResolver>[0]) as unknown as Resolver<ValoresFormulario>,
    defaultValues: {
      nombre: "",
      apellidos: "",
      correo: "",
      telefono: "",
      nombreRestaurante: "",
      funcion: "",
      numeroDeSucursales: "",
      comoAyudarte: "",
    },
  });

  const router = useRouter();

  const guardarLead = useMutation(api.unete.setupFranquicia);

  async function alEnviar(valores: ValoresFormulario) {
    setEstaEnviando(true);
    try {

      const franquiciaId = await guardarLead({
        nombre: valores.nombre,
        apellidos: valores.apellidos,
        correo: valores.correo,
        telefono: valores.telefono,
        nombreRestaurante: valores.nombreRestaurante,
        funcion: valores.funcion,
        numeroDeSucursales: valores.numeroDeSucursales,
        comoAyudarte: valores.comoAyudarte,
      });
      // En vez de mostrar solo el mensaje de éxito, lo mandamos a crear la sucursal
      router.push(`/unete/registro/sucursal?franquiciaId=${franquiciaId}`);
    } catch (error) {
      console.error("Error al registrar lead:", error);
      // Aquí se podría mostrar un mensaje de error si falla la BD
    }
    setEstaEnviando(false);
  }

  if (exito) {
    return (
      <div className="text-center py-10 space-y-4">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
          <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900">¡Gracias por registrarte!</h3>
        <p className="text-sm text-gray-500 max-w-xs mx-auto">
          Un miembro de nuestro equipo se comunicará contigo pronto para activar tu cuenta.
        </p>
        <button
          onClick={() => setExito(false)}
          className="text-sm text-[#da3743] underline underline-offset-2 hover:text-[#b02a33]"
        >
          Enviar otra solicitud
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={manejarEnvio(alEnviar)} className="space-y-4">
      {/* Nombre y apellidos */}
      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Nombre" obligatorio error={errores.nombre?.message}>
          <input className={estiloInput} placeholder="Nombre" {...registrar("nombre")} />
        </Campo>
        <Campo etiqueta="Apellido(s)" obligatorio error={errores.apellidos?.message}>
          <input className={estiloInput} placeholder="Apellido(s)" {...registrar("apellidos")} />
        </Campo>
      </div>

      {/* Correo */}
      <Campo etiqueta="Dirección de correo electrónico" obligatorio error={errores.correo?.message}>
        <input type="email" className={estiloInput} placeholder="you@example.com" {...registrar("correo")} />
      </Campo>

      {/* Teléfono */}
      <Campo etiqueta="Tu número de teléfono" obligatorio error={errores.telefono?.message}>
        <input className={estiloInput} placeholder="55 1234 5678" {...registrar("telefono")} />
      </Campo>

      {/* Nombre del restaurante */}
      <Campo etiqueta="Nombre del restaurante" obligatorio error={errores.nombreRestaurante?.message}>
        <input className={estiloInput} placeholder="Nombre de tu negocio" {...registrar("nombreRestaurante")} />
      </Campo>

      {/* Función */}
      <Campo etiqueta="Función" obligatorio error={errores.funcion?.message}>
        <div className="relative">
          <select className={estiloSelect} {...registrar("funcion")}>
            <option value="" disabled>Seleccionar...</option>
            <option value="gerente">Gerente / Propietario / Presidente</option>
            <option value="finanzas">Finanzas / Contaduría</option>
            <option value="ventas">Ventas / Marketing</option>
            <option value="operaciones">Operaciones / Administración</option>
            <option value="cargo-gerencial">Otro: Cargo gerencial</option>
            <option value="cargo-no-gerencial">Otro: Cargo no gerencial</option>
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">▼</span>
        </div>
      </Campo>

      {/* Número de sucursales */}
      <Campo etiqueta="Número de sucursales" obligatorio error={errores.numeroDeSucursales?.message}>
        <div className="relative">
          <select className={estiloSelect} {...registrar("numeroDeSucursales")}>
            <option value="" disabled>Seleccionar...</option>
            <option value="1">1 sucursal</option>
            <option value="2-5">2 – 5 sucursales</option>
            <option value="6-20">6 – 20 sucursales</option>
            <option value="21+">Más de 20 sucursales</option>
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">▼</span>
        </div>
      </Campo>

      {/* Cómo podemos ayudarte */}
      <Campo etiqueta="¿Cómo podemos ayudarte?" obligatorio error={errores.comoAyudarte?.message}>
        <div className="relative">
          <select className={estiloSelect} {...registrar("comoAyudarte")}>
            <option value="" disabled>Seleccionar...</option>
            <option value="reservas">Sistema de reservaciones</option>
            <option value="visibilidad">Mayor visibilidad en la plataforma</option>
            <option value="pedidos">Gestión de pedidos en línea</option>
            <option value="otro">Otro</option>
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">▼</span>
        </div>
      </Campo>

      {/* Aviso legal */}
      <p className="text-xs text-gray-400 leading-relaxed pt-1">
        Al hacer clic en &quot;Enviar&quot;, aceptas nuestra{" "}
        <span className="underline cursor-pointer text-gray-600">Política de privacidad</span> y también aceptas
        recibir comunicaciones de marketing. Puedes darte de baja en cualquier momento.
      </p>

      <button
        type="submit"
        disabled={estaEnviando}
        className="w-full bg-[#da3743] hover:bg-[#b02a33] disabled:opacity-60 text-white font-semibold py-3 text-sm rounded-sm transition-colors cursor-pointer"
      >
        {estaEnviando ? "Enviando..." : "Enviar"}
      </button>
    </form>
  );
}
