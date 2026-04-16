import { NextResponse } from "next/server"

// EGLC (London City Airport) coordinates
const EGLC_LAT = 51.5053
const EGLC_LON = 0.0553

interface WeatherResult {
  source: string
  sourceUrl: string
  highTemp: number | null
  unit: string
  fetchedAt: string
  status: "success" | "error"
  error?: string
}

// 1. MyWeather2 (MyWeatherTool) - Free weather API
async function fetchMyWeather2(): Promise<WeatherResult> {
  const source = "MyWeatherTool"
  const sourceUrl = "https://www.myweather2.com"
  const apiKey = process.env.MYWEATHER2_KEY

  if (!apiKey) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: "API key not configured (MYWEATHER2_KEY)",
    }
  }

  try {
    // MyWeather2 API endpoint for weather data
    const response = await fetch(
      `http://www.myweather2.com/developer/forecast.ashx?uac=${apiKey}&query=${EGLC_LAT},${EGLC_LON}&output=json`,
      { cache: "no-store" }
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    // Extract max temperature from the response
    const highTemp = data?.weather?.curren_weather?.[0]?.temp_max_c 
      ?? data?.weather?.forecast?.[0]?.day_max_temp_c
      ?? null

    return {
      source,
      sourceUrl,
      highTemp: highTemp ? parseFloat(highTemp) : null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: highTemp ? "success" : "error",
      error: highTemp ? undefined : "Could not parse temperature data",
    }
  } catch (error) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

// 2. AccuWeather API
async function fetchAccuWeather(): Promise<WeatherResult> {
  const source = "AccuWeather"
  const sourceUrl = "https://www.accuweather.com"
  const apiKey = process.env.ACCUWEATHER_KEY

  if (!apiKey) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: "API key not configured (ACCUWEATHER_KEY)",
    }
  }

  try {
    // First, get the location key for EGLC coordinates
    const locationResponse = await fetch(
      `https://dataservice.accuweather.com/locations/v1/cities/geoposition/search?apikey=${apiKey}&q=${EGLC_LAT},${EGLC_LON}`,
      { cache: "no-store" }
    )

    if (!locationResponse.ok) {
      throw new Error(`Location lookup failed: HTTP ${locationResponse.status}`)
    }

    const locationData = await locationResponse.json()
    const locationKey = locationData.Key

    if (!locationKey) {
      throw new Error("Could not find location key")
    }

    // Then get the 1-day forecast
    const forecastResponse = await fetch(
      `https://dataservice.accuweather.com/forecasts/v1/daily/1day/${locationKey}?apikey=${apiKey}&metric=true`,
      { cache: "no-store" }
    )

    if (!forecastResponse.ok) {
      throw new Error(`Forecast failed: HTTP ${forecastResponse.status}`)
    }

    const forecastData = await forecastResponse.json()
    const highTemp = forecastData.DailyForecasts?.[0]?.Temperature?.Maximum?.Value

    return {
      source,
      sourceUrl,
      highTemp: highTemp ?? null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "success",
    }
  } catch (error) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

// 3. Met Office DataHub - EGLC Airport specific
async function fetchMetOfficeEGLC(): Promise<WeatherResult> {
  const source = "Met Office (EGLC)"
  const sourceUrl = "https://datahub.metoffice.gov.uk"
  const clientId = process.env.METOFFICE_CLIENT_ID
  const clientSecret = process.env.METOFFICE_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: "API credentials not configured (METOFFICE_CLIENT_ID, METOFFICE_CLIENT_SECRET)",
    }
  }

  try {
    // Met Office DataHub Site-Specific API
    const response = await fetch(
      `https://data.hub.api.metoffice.gov.uk/sitespecific/v0/point/daily?latitude=${EGLC_LAT}&longitude=${EGLC_LON}`,
      {
        cache: "no-store",
        headers: {
          "apikey": clientId,
          "accept": "application/json",
        },
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    // Extract max temperature from the response
    const highTemp = data?.features?.[0]?.properties?.timeSeries?.[0]?.dayMaxScreenTemperature
      ?? data?.features?.[0]?.properties?.timeSeries?.[0]?.maxScreenAirTemp

    return {
      source,
      sourceUrl,
      highTemp: highTemp ? Math.round(highTemp * 10) / 10 : null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: highTemp ? "success" : "error",
      error: highTemp ? undefined : "Could not parse temperature data",
    }
  } catch (error) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

// 4. Met Office DataHub - General London area
async function fetchMetOfficeLondon(): Promise<WeatherResult> {
  const source = "Met Office (London)"
  const sourceUrl = "https://datahub.metoffice.gov.uk"
  const clientId = process.env.METOFFICE_CLIENT_ID
  const clientSecret = process.env.METOFFICE_CLIENT_SECRET

  // Central London coordinates (slightly different from EGLC to get general London forecast)
  const LONDON_LAT = 51.5074
  const LONDON_LON = -0.1278

  if (!clientId || !clientSecret) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: "API credentials not configured (METOFFICE_CLIENT_ID, METOFFICE_CLIENT_SECRET)",
    }
  }

  try {
    const response = await fetch(
      `https://data.hub.api.metoffice.gov.uk/sitespecific/v0/point/daily?latitude=${LONDON_LAT}&longitude=${LONDON_LON}`,
      {
        cache: "no-store",
        headers: {
          "apikey": clientId,
          "accept": "application/json",
        },
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    const highTemp = data?.features?.[0]?.properties?.timeSeries?.[0]?.dayMaxScreenTemperature
      ?? data?.features?.[0]?.properties?.timeSeries?.[0]?.maxScreenAirTemp

    return {
      source,
      sourceUrl,
      highTemp: highTemp ? Math.round(highTemp * 10) / 10 : null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: highTemp ? "success" : "error",
      error: highTemp ? undefined : "Could not parse temperature data",
    }
  } catch (error) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

// 5. Weather Underground (via IBM Weather API - requires Weather Company Data API key)
async function fetchWunderground(): Promise<WeatherResult> {
  const source = "Weather Underground"
  const sourceUrl = "https://www.wunderground.com"
  const apiKey = process.env.WUNDERGROUND_KEY

  if (!apiKey) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: "API key not configured (WUNDERGROUND_KEY)",
    }
  }

  try {
    // Weather Underground uses IBM Weather Company Data API
    const response = await fetch(
      `https://api.weather.com/v3/wx/forecast/daily/1day?geocode=${EGLC_LAT},${EGLC_LON}&format=json&units=m&language=en-US&apiKey=${apiKey}`,
      { cache: "no-store" }
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    const highTemp = data?.temperatureMax?.[0]

    return {
      source,
      sourceUrl,
      highTemp: highTemp ?? null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "success",
    }
  } catch (error) {
    return {
      source,
      sourceUrl,
      highTemp: null,
      unit: "°C",
      fetchedAt: new Date().toISOString(),
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function GET() {
  // Fetch from all sources in parallel
  const results = await Promise.all([
    fetchMyWeather2(),
    fetchAccuWeather(),
    fetchMetOfficeEGLC(),
    fetchMetOfficeLondon(),
    fetchWunderground(),
  ])

  return NextResponse.json({
    location: {
      name: "London City Airport",
      icao: "EGLC",
      latitude: EGLC_LAT,
      longitude: EGLC_LON,
    },
    results,
    timestamp: new Date().toISOString(),
  })
}
