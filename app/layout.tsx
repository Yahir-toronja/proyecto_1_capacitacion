import type { Metadata } from "next";
// Importamos todas las fuentes que pediste
import { 
  Bevan, 
  Montserrat, 
  Oswald, 
  Rubik, 
  Ubuntu,
  Pixelify_Sans 
} from "next/font/google";
import "./globals.css";

const bevan = Bevan({
  weight: ["400"],
  subsets: ["latin"],
});

const montserrat = Montserrat({
  weight: ["400", "500", "600", "700", "900"],
  subsets: ["latin"],
});

const oswald = Oswald({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const rubik = Rubik({
  weight: ["400", "500", "600", "700", "900"],
  subsets: ["latin"],
});

const ubuntu = Ubuntu({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
});

// "Geist Pixel" no existe nativamente en Google Fonts, pero esta es la equivalente Pixel:
const pixelify = Pixelify_Sans({
  weight: ["400", "500", "600", "700"],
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
