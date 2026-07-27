import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";
import { Webhook } from "svix";

type WebhookEvent = {
  type: string;
  data: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
    username?: string | null;
    email_addresses?: Array<{ email_address: string }>;
    phone_numbers?: Array<{ phone_number: string }>;
  };
};

const http = httpRouter();

http.route({
  path: "/clerk-users-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const event = await validateRequest(request);

      switch (event.type) {
        case "user.created":
        case "user.updated": {
          const email = event.data.email_addresses?.[0]?.email_address || "";
          const nombre =
            `${event.data.first_name || ""} ${event.data.last_name || ""}`.trim() ||
            event.data.username ||
            "Usuario";
          const telefono = event.data.phone_numbers?.[0]?.phone_number || "";

          if (email) {
            await ctx.runMutation(api.usuarios.asegurarUsuario, {
              idClerk: event.data.id,
              email,
              nombre,
              telefono,
            });
          }
          break;
        }

        case "user.deleted":
          break;
      }

      return new Response("OK", { status: 200 });
    } catch (error) {
      console.error("Error procesando Webhook de Clerk:", error);
      return new Response("Error procesando webhook", { status: 400 });
    }
  }),
});

async function validateRequest(request: Request) {
  const payload = await request.text();
  const svixHeaders = {
    "svix-id": request.headers.get("svix-id")!,
    "svix-timestamp": request.headers.get("svix-timestamp")!,
    "svix-signature": request.headers.get("svix-signature")!,
  };

  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!);
  return wh.verify(payload, svixHeaders) as WebhookEvent;
}

export default http;
