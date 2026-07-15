"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import * as React from "react";
import { HeroSection } from "@/components/heroSection";

function restaurantCard(name: string) {
  return (
    <Card className="w-full max-w-sm rounded-xl  shadow-cyan-500/50 shadow-md hover:shadow-xl transition-shadow">
      <CardContent className="p-5 space-y-3">
        <div>
          <h2 className="text-lg font-semibold">{name}</h2>
        </div>
      </CardContent>
    </Card>
  );
}

const restaurants = [
  { name: "Restaurante 1" },
  { name: "Restaurante 2" },
  { name: "Restaurante 3" },
  { name: "Restaurante 4" },
];

export default function Home() {
  const [city, setCity] = React.useState<string>("");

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

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <Navbar city={city} setCity={setCity} />
      <HeroSection />
      <main className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-center text-3xl font-bold tracking-tight">
            Hola Mundo
          </h1>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {restaurants.map((restaurant, index) => (
            <div key={index} className="mb-4">
              {restaurantCard(restaurant.name)}
            </div>
          ))}
        </div>
        <button className="rounded-md bg-primary px-4 py-2 text-white transition-transform duration-150 hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:-translate-y-1">
          Agregar Restaurante
        </button>
      </main>
    </div>
  );
}
