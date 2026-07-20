"use client";

import * as React from "react";
import { HeroSection, getNearestTime } from "@/components/compartidos/heroSection";
import { CategoryRow } from "@/components/region/RestauranteCards";
import { Footer } from "@/components/compartidos/footer";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { parsearSucursales } from "@/lib/mock-data";


export default function Home() {
  const [city, setCity] = React.useState<string>("");
  const [selectedState] = React.useState<string>("");

  // Estados de reserva compartidos
  const [fecha, setFecha] = React.useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = React.useState(() => getNearestTime());
  const [selectedPeople, setSelectedPeople] = React.useState("2 personas");

  // Cargamos las sucursales de Convex y las validamos con Zod
  const sucursalesRaw = useQuery(api.sucursales.listarConCalificacion);
  const sucursales = React.useMemo(() => parsearSucursales(sucursalesRaw), [sucursalesRaw]);

  React.useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const responde = await fetch(
            `/api/locations?lat=${latitude}&lon=${longitude}`
          );
          const data = await responde.json();
          if (data && data.address) {
            const detectedCity = (data.address.city || data.address.town || data.address.state || "") + ", " + (data.address.country || "");
            setCity(detectedCity);
          }
        } catch (error) {
          console.error("Error fetching geolocation name:", error);
        }
      });
    }
  }, []);

  // Lógica de filtrado de disponibilidad en base a la fecha y hora seleccionada
  const sucursalesFiltradas = React.useMemo(() => {
    // Helper: convierte "7:30 p.m." → minutos
    function toMinutes(timeStr: string): number {
      const match = timeStr.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)$/i);
      if (!match) return -1;
      let h = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      const period = match[3].toLowerCase();
      if (period === "p.m." && h !== 12) h += 12;
      if (period === "a.m." && h === 12) h = 0;
      return h * 60 + m;
    }

    const selectedMinutes = toMinutes(selectedTime);

    return sucursales.filter((suc) => {
      // 1. Filtrar por día de la semana (simulación de días de descanso de sucursales)
      if (fecha) {
        const dayOfWeek = fecha.getDay(); // 0 = Domingo, 1 = Lunes, etc.
        // Simulamos que La Cabrera y Kyoto cierran los Domingos
        if (dayOfWeek === 0 && (suc.nombre.includes("Cabrera") || suc.nombre.includes("Kyoto"))) {
          return false;
        }
        // Osteria Bella Italia cierra los Lunes
        if (dayOfWeek === 1 && suc.nombre.includes("Osteria")) {
          return false;
        }
      }

      // 2. Filtrar por hora: ocultar si ningún slot fijo es >= hora seleccionada
      if (selectedTime && suc.horariosReserva && suc.horariosReserva.length > 0) {
        const hasAvailableSlot = suc.horariosReserva.some(
          (slot) => toMinutes(slot) >= selectedMinutes
        );
        if (!hasAvailableSlot) return false;
      }

      // 3. Filtrar por ubicación: si hay un estado/ciudad seleccionado en el navbar
      if (selectedState || city) {
        const estadoMatch = selectedState
          ? suc.estado.toLowerCase().includes(selectedState.toLowerCase())
          : true;
        const ciudadMatch = city
          ? suc.ciudad.toLowerCase().includes(city.toLowerCase()) ||
            suc.estado.toLowerCase().includes(city.toLowerCase())
          : true;
        // Si hay estado seleccionado, filtra por estado; si solo hay ciudad, por ciudad
        if (selectedState && !estadoMatch) return false;
        if (!selectedState && city && !ciudadMatch) return false;
      }

      return true;
    });
  }, [fecha, selectedTime, selectedState, city]);

  // Clasificamos las sucursales filtradas en categorías del home
  const populares = sucursalesFiltradas.filter(s => s.calificacion && s.calificacion >= 4.7);
  const romanticos = sucursalesFiltradas.filter(s => s.etiquetas?.includes("Romántico") || s.tipoDeComida === "Cortes de Carne");

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <HeroSection 
        fecha={fecha}
        setFecha={setFecha}
        selectedTime={selectedTime}
        setSelectedTime={setSelectedTime}
        selectedPeople={selectedPeople}
        setSelectedPeople={setSelectedPeople}
      />
      
      <main className="mx-auto w-full max-w-6xl px-6 py-12 space-y-12">
        {populares.length > 0 ? (
          <CategoryRow 
            title="Los más valorados" 
            subtitle="Los restaurantes favoritos de la comunidad con las calificaciones más altas"
            sucursales={populares}
            selectedTime={selectedTime}
            fecha={fecha}
          />
        ) : (
          <div className="py-4 text-center text-gray-400 border border-dashed border-gray-250">
            No hay restaurantes populares disponibles para el día u hora seleccionados.
          </div>
        )}
        
        {romanticos.length > 0 && (
          <CategoryRow 
            title="Para una ocasión especial" 
            subtitle="Ambiente íntimo, cenas románticas y cortes de autor excepcionales"
            sucursales={romanticos}
            selectedTime={selectedTime}
            fecha={fecha}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
