"use client"

import { useState } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { WeatherCard } from "@/components/weather-card"
import {
  RefreshCw,
  MapPin,
  Plane,
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react"

interface WeatherResult {
  source: string
  sourceUrl: string
  highTemp: number | null
  unit: string
  fetchedAt: string
  status: "success" | "error"
  error?: string
}

interface WeatherData {
  location: {
    name: string
    icao: string
    latitude: number
    longitude: number
  }
  results: WeatherResult[]
  timestamp: string
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function WeatherFetcher() {
  const [hasFetched, setHasFetched] = useState(false)

  const { data, error, isLoading, mutate } = useSWR<WeatherData>(
    hasFetched ? "/api/weather" : null,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  )

  const handleFetch = () => {
    setHasFetched(true)
    mutate()
  }

  const successfulResults =
    data?.results.filter(
      (r) => r.status === "success" && r.highTemp !== null
    ) || []
  const averageTemp =
    successfulResults.length > 0
      ? Math.round(
          (successfulResults.reduce((sum, r) => sum + (r.highTemp || 0), 0) /
            successfulResults.length) *
            10
        ) / 10
      : null

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header Card */}
      <Card className="border-2 bg-gradient-to-br from-sky-500/5 via-transparent to-amber-500/5">
        <CardHeader className="text-center pb-2">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Plane className="size-6 text-sky-500" />
            <CardTitle className="text-2xl font-bold">
              EGLC Weather Fetcher
            </CardTitle>
          </div>
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <MapPin className="size-4" />
            <span>London City Airport (EGLC)</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            51.5053°N, 0.0553°E
          </p>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <Button
            onClick={handleFetch}
            disabled={isLoading}
            size="lg"
            className="gap-2 px-8 bg-sky-600 hover:bg-sky-700 text-white"
          >
            <RefreshCw
              className={`size-5 ${isLoading ? "animate-spin" : ""}`}
            />
            {isLoading ? "Fetching..." : "Fetch Weather Data"}
          </Button>

          {data && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-4" />
              Last fetched: {new Date(data.timestamp).toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error State */}
      {error && (
        <Card className="border-red-500/30 bg-red-500/5">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertCircle className="size-5 text-red-500" />
            <p className="text-red-600">
              Failed to fetch weather data. Please try again.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Summary Card */}
      {data && successfulResults.length > 0 && (
        <Card className="border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center size-12 rounded-full bg-amber-500/20">
                  <TrendingUp className="size-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Average High (from {successfulResults.length} sources)
                  </p>
                  <p className="text-2xl font-bold text-amber-600">
                    {averageTemp}°C
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Sources</p>
                <p className="text-lg font-semibold">
                  {successfulResults.length}/{data.results.length} successful
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weather Cards Grid */}
      {data && (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.results.map((result) => (
            <WeatherCard key={result.source} data={result} />
          ))}
        </div>
      )}

      {/* Initial State */}
      {!hasFetched && !isLoading && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Plane className="size-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              Click the button above to fetch the latest high temperature
              forecasts for EGLC from multiple weather sources.
            </p>
          </CardContent>
        </Card>
      )}

      {/* API Keys Info */}
      <Card className="bg-muted/30">
        <CardContent className="py-4">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <AlertCircle className="size-4 text-amber-500" />
            Data Sources Configuration
          </h3>
          <ul className="text-sm text-muted-foreground space-y-1.5">
            <li>
              • <strong>MyWeatherTool</strong> - Requires MYWEATHER2_KEY (myweather2.com)
            </li>
            <li>
              • <strong>AccuWeather</strong> - Requires ACCUWEATHER_KEY (developer.accuweather.com)
            </li>
            <li>
              • <strong>Met Office (EGLC)</strong> - Requires METOFFICE_CLIENT_ID + METOFFICE_CLIENT_SECRET (datahub.metoffice.gov.uk)
            </li>
            <li>
              • <strong>Met Office (London)</strong> - Uses same credentials as above
            </li>
            <li>
              • <strong>Weather Underground</strong> - Requires WUNDERGROUND_KEY (IBM Weather Company API)
            </li>
          </ul>
          <p className="text-xs text-muted-foreground mt-3">
            Add API keys in Settings (gear icon) → Vars to enable each source.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
