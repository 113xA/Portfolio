import { NextResponse } from "next/server"
import { getArtistStats } from "@/lib/spotify"

export const revalidate = 3600 // Revalidate every hour

export async function GET() {
  try {
    const stats = await getArtistStats()

    if (!stats) {
      // Return fallback stats when Spotify API is not configured
      return NextResponse.json({
        followers: 38,
        totalAlbums: 7,
        popularity: 0,
        yearsActive: new Date().getFullYear() - 2020,
        configured: false,
      })
    }

    return NextResponse.json({
      followers: stats.followers,
      totalAlbums: stats.totalAlbums,
      popularity: stats.popularity,
      yearsActive: new Date().getFullYear() - 2020,
      topTracks: stats.topTracks,
      genres: stats.genres,
      profileImage: stats.profileImage,
      configured: true,
    })
  } catch (error) {
    console.error("Spotify API error:", error)
    return NextResponse.json(
      {
        followers: 38,
        totalAlbums: 7,
        popularity: 0,
        yearsActive: new Date().getFullYear() - 2020,
        configured: false,
      },
      { status: 200 }
    )
  }
}
