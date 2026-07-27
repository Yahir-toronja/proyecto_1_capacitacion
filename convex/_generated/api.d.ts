/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as emails from "../emails.js";
import type * as favoritos from "../favoritos.js";
import type * as http from "../http.js";
import type * as menu from "../menu.js";
import type * as mesas from "../mesas.js";
import type * as pedidos from "../pedidos.js";
import type * as personal from "../personal.js";
import type * as resennas from "../resennas.js";
import type * as reservas from "../reservas.js";
import type * as sucursales from "../sucursales.js";
import type * as unete from "../unete.js";
import type * as usuarios from "../usuarios.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  emails: typeof emails;
  favoritos: typeof favoritos;
  http: typeof http;
  menu: typeof menu;
  mesas: typeof mesas;
  pedidos: typeof pedidos;
  personal: typeof personal;
  resennas: typeof resennas;
  reservas: typeof reservas;
  sucursales: typeof sucursales;
  unete: typeof unete;
  usuarios: typeof usuarios;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
