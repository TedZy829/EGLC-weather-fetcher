"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  Thermometer,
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

export function WeatherCard({ data }: { data: WeatherResult }) {
  const isSuccess = data.status === "success" && data.highTemp !== null

  return (
    <Card
      className={`relative overflow-hidden transition-all duration-300 ${
        isSuccess
          ? "border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-transparent"
          : "border-red-500/30 bg-gradient-to-br from-red-500/5 to-transparent"
      }`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-semibold">{data.source}</CardTitle>
          <Badge
            variant={isSuccess ? "default" : "destructive"}
            className={`${
              isSuccess
                ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="mr-1 size-3" />
            ) : (
              <XCircle className="mr-1 size-3" />
            )}
            {isSuccess ? "Success" : "Error"}
          </Badge>
        </div>
        <a
          href={data.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {data.sourceUrl.replace("https://", "")}
          <ExternalLink className="size-3" />
        </a>
      </CardHeader>
      <CardContent>
        {isSuccess ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-14 rounded-full bg-amber-500/10">
              <Thermometer className="size-7 text-amber-500" />
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground">
                {data.highTemp}
                <span className="text-xl font-normal text-muted-foreground">
                  {data.unit}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">High Temperature</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-14 rounded-full bg-red-500/10">
              <XCircle className="size-7 text-red-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-red-600">
                {data.error || "Failed to fetch data"}
              </p>
              <p className="text-xs text-muted-foreground">
                {data.error?.includes("API key")
                  ? "Configure API key in Settings → Vars"
                  : "Check network connection"}
              </p>
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Fetched: {new Date(data.fetchedAt).toLocaleTimeString()}
        </p>
      </CardContent>
    </Card>
  )
}
