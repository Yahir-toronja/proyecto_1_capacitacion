import { Id } from "@/convex/_generated/dataModel";

export interface SucursalFormState {
  _id?: Id<"sucursales">;
  nombre: string;
  descripcion: string;
  direccion: string;
  ciudad: string;
  estado: string;
  pais: string;
  postal: string;
  telefono: string;
  horarios: string;
  capacidad: number;
  tipoDeComida: string;
  activo: boolean;
  zona: string;
  precios: string;
}

export const initialFormState: SucursalFormState = {
  nombre: "",
  descripcion: "",
  direccion: "",
  ciudad: "",
  estado: "",
  pais: "México",
  postal: "",
  telefono: "",
  horarios: "Lunes a Domingo: 12:00 - 23:00",
  capacidad: 50,
  tipoDeComida: "Mexicana",
  activo: true,
  zona: "",
  precios: "$$",
};
