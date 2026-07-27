"use client";

import { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams, useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

type ValoresSucursal = {
  nombre: string;
  direccion: string;
  ciudad: string;
  estado: string;
  pais: string;
  postal: string;
  capacidad: string;
  tipoDeComida: string;
  horarios: string;
};

const estiloInput =
  "w-full border border-gray-300 focus:border-gray-700 focus:outline-none rounded-sm py-2.5 px-3 text-sm bg-white placeholder:text-gray-400 transition-colors";

function Campo({
  etiqueta,
  children,
}: {
  etiqueta: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">{etiqueta}</label>
      {children}
    </div>
  );
}

function SetupSucursalForm() {
  const searchParams = useSearchParams();
  const franquiciaId = searchParams.get("franquiciaId") as Id<"franquicias">;
  const router = useRouter();
  const [estaEnviando, setEstaEnviando] = useState(false);

  const { register, handleSubmit } = useForm<ValoresSucursal>({
    defaultValues: {
      nombre: "Principal",
      pais: "México",
      horarios: "Lunes a Domingo, 13:00 - 23:00",
    },
  });

  const crearSucursal = useMutation(api.sucursales.crearSucursalInicial);

  async function alEnviar(valores: ValoresSucursal) {
    if (!franquiciaId) return;
    setEstaEnviando(true);
    try {
      await crearSucursal({
        ...valores,
        franquiciaId,
        capacidad: parseInt(valores.capacidad) || 50,
      });
      // Redirigir al panel de administración final
      router.push("/unete/registro/exito");
    } catch (error) {
      console.error("Error al crear la sucursal", error);
    }
    setEstaEnviando(false);
  }

  if (!franquiciaId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <p className="text-red-500">Error: No se encontró la franquicia.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <div className="flex-1 overflow-y-auto flex flex-col justify-center py-12 px-8">
        <div className="max-w-2xl w-full mx-auto bg-white p-8 border border-gray-200 rounded-sm shadow-sm">
          <div className="mb-8 border-b border-gray-100 pb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#da3743] mb-2">
              Paso 2 de 2
            </p>
            <h1 className="text-2xl font-bold text-gray-900">
              Perfil de tu primera sucursal
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Esta información es necesaria para que los comensales puedan encontrar tu restaurante y hacer reservaciones.
            </p>
          </div>

          <form onSubmit={handleSubmit(alEnviar)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Campo etiqueta="Nombre de la sucursal (ej. Polanco, Roma)">
                <input {...register("nombre", { required: true })} className={estiloInput} />
              </Campo>

              <Campo etiqueta="Tipo de Comida (ej. Italiana, Mexicana)">
                <input {...register("tipoDeComida", { required: true })} className={estiloInput} />
              </Campo>

              <div className="md:col-span-2">
                <Campo etiqueta="Dirección completa">
                  <input {...register("direccion", { required: true })} className={estiloInput} />
                </Campo>
              </div>

              <Campo etiqueta="Ciudad">
                <input {...register("ciudad", { required: true })} className={estiloInput} />
              </Campo>

              <Campo etiqueta="Estado / Provincia">
                <input {...register("estado", { required: true })} className={estiloInput} />
              </Campo>

              <Campo etiqueta="Código Postal">
                <input {...register("postal", { required: true })} className={estiloInput} />
              </Campo>

              <Campo etiqueta="País">
                <input {...register("pais", { required: true })} className={estiloInput} />
              </Campo>

              <Campo etiqueta="Horarios de apertura">
                <input {...register("horarios", { required: true })} className={estiloInput} />
              </Campo>

              <Campo etiqueta="Capacidad aprox. de comensales">
                <input type="number" {...register("capacidad", { required: true })} className={estiloInput} />
              </Campo>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                disabled={estaEnviando}
                className="w-full bg-[#da3743] hover:bg-[#b02a33] disabled:opacity-60 text-white font-semibold py-3 text-sm rounded-sm transition-colors cursor-pointer"
              >
                {estaEnviando ? "Guardando..." : "Finalizar configuración"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function SetupSucursalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 text-gray-500 text-sm">
          Cargando formulario...
        </div>
      }
    >
      <SetupSucursalForm />
    </Suspense>
  );
}
