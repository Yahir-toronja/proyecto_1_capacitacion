import { action } from "./_generated/server";
import { v } from "convex/values";
import { Resend } from "resend";

/**
 * Obtiene el cliente de Resend si la API Key está configurada.
 * Se inicializa perezosamente para evitar errores durante el bundling o codegen si la variable no existe aún.
 */
function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    return null;
  }
  return new Resend(apiKey);
}

// Dirección de origen (usar dominio verificado o la cuenta dev predeterminada)
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "RestoCloud <onboarding@resend.dev>";

/**
 * Envía correo de confirmación de reserva al comensal.
 */
export const enviarConfirmacionReserva = action({
  args: {
    destinatario: v.string(),
    nombreCliente: v.string(),
    nombreRestaurante: v.string(),
    direccion: v.string(),
    fecha: v.string(),
    hora: v.string(),
    personas: v.number(),
    codigoReserva: v.string(),
  },
  handler: async (ctx, args) => {
    const resend = getResendClient();
    if (!resend) {
      console.warn("RESEND_API_KEY no configurada. Omitiendo envío de correo de confirmación.");
      return { success: false, reason: "API Key missing" };
    }

    try {
      const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: [args.destinatario],
        subject: `✅ Reservación Confirmada — ${args.nombreRestaurante}`,
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
            <!-- Header -->
            <div style="background: #006847; padding: 32px 24px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 800;">
                RestoCloud
              </h1>
              <p style="color: #a7f3d0; margin: 8px 0 0; font-size: 13px; font-weight: 600;">
                Tu reservación ha sido registrada exitosamente
              </p>
            </div>
            
            <!-- Body -->
            <div style="padding: 32px 24px;">
              <p style="font-size: 16px; color: #1e293b; margin: 0 0 24px;">
                Hola <strong>${args.nombreCliente}</strong>,
              </p>
              
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
                <h2 style="font-size: 18px; color: #006847; margin: 0 0 16px; font-weight: 800;">
                  ${args.nombreRestaurante}
                </h2>
                
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b;">📅 Fecha</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 700; text-align: right;">${args.fecha}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b;">🕐 Hora</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 700; text-align: right;">${args.hora}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b;">👥 Personas</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 700; text-align: right;">${args.personas} comensales</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b;">📍 Dirección</td>
                    <td style="padding: 8px 0; color: #1e293b; font-weight: 700; text-align: right;">${args.direccion}</td>
                  </tr>
                </table>
              </div>
              
              <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 16px; text-align: center;">
                <p style="margin: 0; font-size: 12px; color: #065f46; font-weight: 600;">Código de Reservación</p>
                <p style="margin: 6px 0 0; font-size: 24px; font-weight: 900; color: #006847; letter-spacing: 2px;">
                  ${args.codigoReserva}
                </p>
              </div>
              
              <p style="font-size: 13px; color: #64748b; margin: 24px 0 0; line-height: 1.6;">
                Presenta este código al llegar al restaurante. Si deseas modificar o cancelar tu reservación, por favor realiza el cambio a través del portal de usuario con anticipación.
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background: #f8fafc; padding: 20px 24px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 11px; color: #94a3b8; font-weight: 500;">
                © RestoCloud — Sistema Inteligente de Reserva de Restaurantes
              </p>
            </div>
          </div>
        `,
      });

      if (error) {
        console.error("Error enviando email de confirmación:", error);
        return { success: false, error };
      }

      return { success: true, emailId: data?.id };
    } catch (e) {
      console.error("Excepción al enviar email de confirmación:", e);
      return { success: false, error: String(e) };
    }
  },
});

/**
 * Envía correo de cancelación de reserva al comensal.
 */
export const enviarCancelacionReserva = action({
  args: {
    destinatario: v.string(),
    nombreCliente: v.string(),
    nombreRestaurante: v.string(),
    fecha: v.string(),
    codigoReserva: v.string(),
  },
  handler: async (ctx, args) => {
    const resend = getResendClient();
    if (!resend) {
      console.warn("RESEND_API_KEY no configurada. Omitiendo envío de correo de cancelación.");
      return { success: false };
    }

    try {
      const { error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: [args.destinatario],
        subject: `❌ Reservación Cancelada — ${args.nombreRestaurante}`,
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
            <div style="background: #dc2626; padding: 32px 24px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 22px; font-weight: 800;">Reservación Cancelada</h1>
              <p style="color: #fecdd3; margin: 6px 0 0; font-size: 13px;">${args.nombreRestaurante}</p>
            </div>
            <div style="padding: 32px 24px; color: #334155; font-size: 14px; line-height: 1.6;">
              <p>Hola <strong>${args.nombreCliente}</strong>,</p>
              <p>Te confirmamos que tu reservación con código <strong>${args.codigoReserva}</strong> para el día <strong>${args.fecha}</strong> en <strong>${args.nombreRestaurante}</strong> ha sido cancelada.</p>
              <p style="color: #64748b; font-size: 13px; margin-top: 24px;">
                Si deseas agendar nuevamente, puedes explorar disponibilidades en nuestro portal de restaurantes.
              </p>
            </div>
          </div>
        `,
      });

      if (error) console.error("Error enviando email de cancelación:", error);
      return { success: !error };
    } catch (e) {
      console.error("Excepción enviando cancelacion de reserva:", e);
      return { success: false };
    }
  },
});

/**
 * Envía notificación al restaurante cuando se registra una nueva reservación.
 */
export const notificarNuevaReservaAlRestaurante = action({
  args: {
    destinatario: v.string(),
    nombreCliente: v.string(),
    telefono: v.optional(v.string()),
    fecha: v.string(),
    hora: v.string(),
    personas: v.number(),
    nota: v.optional(v.string()),
    nombreSucursal: v.string(),
  },
  handler: async (ctx, args) => {
    const resend = getResendClient();
    if (!resend) return { success: false };

    try {
      const { error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: [args.destinatario],
        subject: `🔔 Nueva Reservación — ${args.nombreCliente} (${args.personas} pax)`,
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
            <div style="background: #006847; padding: 24px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 20px; font-weight: 800;">Nueva Reservación Recibida</h1>
              <p style="color: #a7f3d0; margin: 4px 0 0; font-size: 13px;">${args.nombreSucursal}</p>
            </div>
            <div style="padding: 24px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #334155;">
                <tr><td style="padding: 8px 0; color: #64748b;">Cliente</td><td style="font-weight: 700; text-align: right;">${args.nombreCliente}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;">Teléfono</td><td style="font-weight: 700; text-align: right;">${args.telefono || "No especificado"}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;">Fecha</td><td style="font-weight: 700; text-align: right;">${args.fecha}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;">Hora</td><td style="font-weight: 700; text-align: right;">${args.hora}</td></tr>
                <tr><td style="padding: 8px 0; color: #64748b;">Personas</td><td style="font-weight: 700; text-align: right;">${args.personas} pax</td></tr>
                ${args.nota ? `<tr><td style="padding: 8px 0; color: #64748b;">Nota / Ocasión</td><td style="font-weight: 700; text-align: right;">${args.nota}</td></tr>` : ""}
              </table>
              <p style="margin-top: 24px; font-size: 13px; color: #64748b; text-align: center;">
                Ingresa al panel del restaurante en RestoCloud para asignar mesa y gestionar la reservación.
              </p>
            </div>
          </div>
        `,
      });

      if (error) console.error("Error al notificar al restaurante:", error);
      return { success: !error };
    } catch (e) {
      console.error("Excepción enviando aviso a restaurante:", e);
      return { success: false };
    }
  },
});

/**
 * Envía correo de bienvenida tras la aprobación de la franquicia.
 */
export const enviarBienvenidaFranquicia = action({
  args: {
    destinatario: v.string(),
    nombreFranquicia: v.string(),
    plan: v.string(),
    nombreRepresentante: v.string(),
  },
  handler: async (ctx, args) => {
    const resend = getResendClient();
    if (!resend) return { success: false };

    try {
      const { error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: [args.destinatario],
        subject: `🎉 ¡Bienvenido a RestoCloud! — ${args.nombreFranquicia}`,
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
            <div style="background: linear-gradient(135deg, #006847, #004d34); padding: 40px 24px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 26px; font-weight: 900;">¡Franquicia Aprobada!</h1>
              <p style="color: #a7f3d0; margin: 10px 0 0; font-size: 14px;">Bienvenido a la red de RestoCloud</p>
            </div>
            <div style="padding: 32px 24px; color: #334155; font-size: 14px; line-height: 1.6;">
              <p>Hola <strong>${args.nombreRepresentante}</strong>,</p>
              <p>Nos alegra informarte que tu solicitud de franquicia para <strong>${args.nombreFranquicia}</strong> ha sido aprobada con éxito.</p>
              <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 16px; margin: 20px 0;">
                <p style="margin: 0; font-size: 13px; color: #065f46;"><strong>Plan Asignado:</strong> ${args.plan.toUpperCase()}</p>
                <p style="margin: 6px 0 0; font-size: 13px; color: #065f46;"><strong>Estado de Sucursales:</strong> ✅ En Línea</p>
              </div>
              <p>Ya puedes gestionar tu negocio en el Portal del Restaurante:</p>
              <ul style="font-size: 13px; color: #475569; line-height: 1.8; padding-left: 20px;">
                <li>Configura planos de mesas y aforos por sucursal</li>
                <li>Personaliza precios y catálogo del menú digital</li>
                <li>Recibe y gestiona comandas POS en tiempo real</li>
                <li>Asigna roles a tu equipo y colaboradores</li>
              </ul>
            </div>
          </div>
        `,
      });

      if (error) console.error("Error al enviar email de bienvenida a franquicia:", error);
      return { success: !error };
    } catch (e) {
      console.error("Excepción enviando bienvenida:", e);
      return { success: false };
    }
  },
});
