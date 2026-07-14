// usuarios.ts
import {mutation, query} from "./_generated/server";
import { v } from "convex/values";

export const verUsuario = query({
    args:{},
    handler: async (ctx) => {
        return await ctx.db.query("usuarios").collect();
    }
})