import { NextResponse } from "next/server"

// Caché en memoria para evitar hacer 32 peticiones HTTP en cada carga
let cachedLocations: Array<{ estado: string; region: string[] }> | null = null;

interface InegiState {
  cve_ent: string;
  nomgeo: string;
}

interface InegiMunicipality {
  nomgeo: string;
}

async function getLocationsFromINEGI() {
  if (cachedLocations) {
    return cachedLocations;
  }

  try {
    // 1. Obtener todos los estados de México (AGEE)
    const statesResponse = await fetch("https://gaia.inegi.org.mx/wscatgeo/v2/mgee/")
    const statesData = await statesResponse.json()
    const statesList = statesData.datos || []

    // 2. Obtener los municipios (AGEM) de todos los estados en paralelo
    const locations = await Promise.all(
      statesList.map(async (state: InegiState) => {
        try {
          const munResponse = await fetch(`https://gaia.inegi.org.mx/wscatgeo/v2/mgem/${state.cve_ent}`)
          const munData = await munResponse.json()
          const municipalities = munData.datos || []
          return {
            estado: state.nomgeo,
            region: municipalities.map((m: InegiMunicipality) => m.nomgeo),
          }
        } catch (err) {
          console.error(`Error al cargar municipios para el estado ${state.nomgeo}:`, err)
          return {
            estado: state.nomgeo,
            region: [],
          }
        }
      })
    )

    // Guardar en la caché en memoria
    cachedLocations = locations
    return locations
  } catch (error) {
    console.error("Error al conectar con la API de INEGI:", error)
    return []
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get("lat")
  const lon = searchParams.get("lon")

  // Caso 1: Si hay coordenadas de geolocalización, hacemos búsqueda reversa con Nominatim
  if (lat && lon) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=es`,
        {
          headers: {
            "User-Agent": "RestoCloud-App/1.0 (contact: support@restocloud.com)"
          }
        }
      )
      const data = await response.json()
      
      const address = data?.address || {}
      const ciudad =
        address.city ||
        address.town ||
        address.municipality ||
        address.county ||
        address.suburb ||
        address.village ||
        address.state_district ||
        "";
      const estado = address.state || address.region || "";

      return NextResponse.json({
        ciudad,
        estado,
        address: data?.address || null,
        displayName: data?.display_name || ""
      })
    } catch (error) {
      console.error("Error in reverse geocoding API:", error)
      return NextResponse.json({ ciudad: "", estado: "", address: null, error: "Error de geolocalización" })
    }
  }

  // Caso 2: Por defecto, consultamos la API pública de INEGI de manera dinámica
  const locationsList = await getLocationsFromINEGI()
  return NextResponse.json(locationsList)
}