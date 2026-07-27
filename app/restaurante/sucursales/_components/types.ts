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
  maxPersonasPorReserva: number;
  tipoDeComida: string;
  activo: boolean;
  zona: string;
  precios: string;
  fotos: string[];
  lat?: number;
  lng?: number;
  horariosReserva: string[];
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
  maxPersonasPorReserva: 8,
  tipoDeComida: "Mexicana",
  activo: true,
  zona: "",
  precios: "$$",
  fotos: [],
  lat: 0,
  lng: 0,
  horariosReserva: ["13:00 p.m.", "14:30 p.m.", "19:00 p.m.", "20:30 p.m."],
};
