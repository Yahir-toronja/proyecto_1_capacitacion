import { NextResponse } from "next/server";
import { MOCK_SUCURSALES } from "@/lib/mock-data";

// Calcula cuántos restaurantes activos hay por estado y ciudad
const conteoEstado: Record<string, number> = {};
const conteoCiudad: Record<string, number> = {};

MOCK_SUCURSALES.forEach((sucursal) => {
  if (sucursal.activo) {
    conteoEstado[sucursal.estado] = (conteoEstado[sucursal.estado] || 0) + 1;
    conteoCiudad[sucursal.ciudad] = (conteoCiudad[sucursal.ciudad] || 0) + 1;
  }
});

// GET /api/routas → retorna los conteos para que el Navbar los muestre
export async function GET() {
  return NextResponse.json({
    conteoEstado,
    conteoCiudad,
  });
}
