// usuarios.ts
import {mutation, query} from "./_generated/server";


export const verUsuario = query({
    args:{},
    handler: async (ctx) => {
        return await ctx.db.query("usuarios").collect();
    }
})