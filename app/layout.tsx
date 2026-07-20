import type { Metadata } from "next";
// Importamos todas las fuentes que pediste
import { Ubuntu } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/components/compartidos/ConvexClientProvider";
import { Navbar } from "@/components/compartidos/navbar";

const ubuntu = Ubuntu({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RestoCloud",
  description: "Reserva mesa en los mejores restaurantes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Solo cambia "ubuntu.className" por "oswald.className", "montserrat.className", etc.
    <html lang="es" className={`${ubuntu.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ConvexClientProvider>
          <Navbar />
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
