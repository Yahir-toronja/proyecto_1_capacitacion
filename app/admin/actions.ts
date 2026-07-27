"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function aprobarSolicitudAction(
  franquiciaId: string,
  nombreRepresentante: string,
  correo: string
) {
  try {
    const client = await clerkClient();
    
    // Verificar si el usuario ya posee una cuenta en Clerk por su correo
    const existingUsers = await client.users.getUserList({ emailAddress: [correo] });
    
    let userId = "";
    let mensajeRespuesta = "";

    if (existingUsers.data.length > 0) {
      userId = existingUsers.data[0].id;
      mensajeRespuesta = `Aprobado. Se vincularon los permisos de dueño de restaurante a la cuenta existente (${correo}).`;
    } else {
      const password = Math.random().toString(36).slice(-8) + "A1!";
      const user = await client.users.createUser({
        emailAddress: [correo],
        password: password,
        firstName: nombreRepresentante.split(" ")[0] || "Admin",
        lastName: nombreRepresentante.split(" ").slice(1).join(" ") || "",
      });
      userId = user.id;
      mensajeRespuesta = `Aprobado. Se creó una nueva cuenta de socio. Contraseña temporal: ${password}`;
    }

    // Llamar a Convex para vincular el registro de personal y franquicia
    await convex.mutation(api.admin.aprobarFranquicia, {
      franquiciaId: franquiciaId as Id<"franquicias">,
      idClerk: userId,
      nombreUsuario: nombreRepresentante,
      email: correo,
    });

    return { 
      success: true, 
      mensaje: mensajeRespuesta
    };
  } catch (error: unknown) {
    console.error("Error al aprobar solicitud:", error);
    const msj = error instanceof Error ? error.message : "Error desconocido";
    return { success: false, error: msj };
  }
}

export async function rechazarSolicitudAction(franquiciaId: string) {
  try {
    await convex.mutation(api.admin.cambiarEstatusFranquicia, {
      franquiciaId: franquiciaId as Id<"franquicias">,
      nuevoEstatus: "rechazada",
    });
    return { success: true, mensaje: "La solicitud ha sido rechazada con éxito." };
  } catch (error: unknown) {
    console.error("Error al rechazar solicitud:", error);
    const msj = error instanceof Error ? error.message : "Error desconocido";
    return { success: false, error: msj };
  }
}

