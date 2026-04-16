import { WeatherFetcher } from "@/components/weather-fetcher"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-12 px-4">
      <WeatherFetcher />
    </main>
  )
}
