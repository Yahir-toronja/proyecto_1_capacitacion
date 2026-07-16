"use client";

import { Navbar } from "@/components/navbar";
import * as React from "react";
import { HeroSection, getNearestTime } from "@/components/heroSection";
import { CategoryRow, MOCK_SUCURSALES } from "@/components/RestauranteCards";

// Helper para verificar si la hora seleccionada (ej: "7:30 p.m.") cae dentro del horario de la sucursal (ej: "13:00 - 23:00")
function isTimeWithinRange(timeStr: string, rangeStr: string): boolean {
  try {
    const timeMatch = timeStr.match(/^(\d+):(\d+)\s*(a\.m\.|p\.m\.)$/i);
    if (!timeMatch) return true;
    let [_, hStr, mStr, period] = timeMatch;
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (period.toLowerCase() === "p.m." && h !== 12) h += 12;
    if (period.toLowerCase() === "a.m." && h === 12) h = 0;
    const targetMinutes = h * 60 + m;

    const rangeMatch = rangeStr.match(/^(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})$/);
    if (!rangeMatch) return true;
    const [__, startH, startM, endH, endM] = rangeMatch.map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    // Si el rango cruza la medianoche (ej: 18:00 - 02:00)
    if (endMinutes < startMinutes) {
      return targetMinutes >= startMinutes || targetMinutes <= endMinutes;
    }
    return targetMinutes >= startMinutes && targetMinutes <= endMinutes;
  } catch (e) {
    return true;
  }
}

export default function Home() {
  const [city, setCity] = React.useState<string>("");

  // Estados de reserva compartidos
  const [fecha, setFecha] = React.useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = React.useState(() => getNearestTime());
  const [selectedPeople, setSelectedPeople] = React.useState("2 personas");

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

    return MOCK_SUCURSALES.filter((suc) => {
      // 1. Filtrar por día de la semana (simulación de días de descanso de sucursales)
      if (fecha) {
        const dayOfWeek = fecha.getDay(); // 0 = Domingo, 1 = Lunes, etc.
        // Simulamos que La Cabrera y Kyoto cierran los Domingos
        if (dayOfWeek === 0 && (suc._id === "suc1" || suc._id === "suc5")) {
          return false;
        }
        // Osteria Bella Italia cierra los Lunes
        if (dayOfWeek === 1 && suc._id === "suc3") {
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

      return true;
    });
  }, [fecha, selectedTime]);

  // Clasificamos las sucursales filtradas en categorías del home
  const populares = sucursalesFiltradas.filter(s => s.calificacion && s.calificacion >= 4.7);
  const romanticos = sucursalesFiltradas.filter(s => s.etiquetas?.includes("Romántico") || s.tipoDeComida === "Cortes de Carne");

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/50">
      <Navbar city={city} setCity={setCity} />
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
    </div>
  );
}
