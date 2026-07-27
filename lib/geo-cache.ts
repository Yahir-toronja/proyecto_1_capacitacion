// Cache global de geolocalización que persiste entre navegaciones client-side
// Evita re-consultar la API de geolocalización en cada cambio de ruta

interface GeoCache {
  ciudad: string;
  estado: string;
  detectado: boolean;
}

const defaultCache: GeoCache = {
  ciudad: "",
  estado: "",
  detectado: false,
};

export function getGeoCache(): GeoCache {
  if (typeof window === "undefined") return { ...defaultCache };
  try {
    const stored = localStorage.getItem("restocloud_geocache");
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Error reading geo cache", e);
  }
  return { ...defaultCache };
}

export function setGeoCache(ciudad: string, estado: string): void {
  const newCache = { ciudad, estado, detectado: true };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("restocloud_geocache", JSON.stringify(newCache));
    } catch (e) {
      console.error("Error setting geo cache", e);
    }
  }
}

export function isGeoDetected(): boolean {
  return getGeoCache().detectado;
}
