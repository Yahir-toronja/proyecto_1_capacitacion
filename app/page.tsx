import { Card, CardContent } from "@/components/ui/card";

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
  return (
    <div className="flex min-h-screen flex-col items-center bg-muted/30">
      <main className="mx-auto max-w-4xl px-6 py-10 ">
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
