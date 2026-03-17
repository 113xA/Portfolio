// Spotify API integration for fetching artist stats
// Requires SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET environment variables

const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token"
const SPOTIFY_API_BASE = "https://api.spotify.com/v1"

// Your Spotify Artist ID
const ARTIST_ID = process.env.SPOTIFY_ARTIST_ID || "08y9D7IfS2J2n25PhNdEDm"

interface SpotifyTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

interface SpotifyArtist {
  id: string
  name: string
  followers: {
    total: number
  }
  popularity: number
  images: Array<{
    url: string
    height: number
    width: number
  }>
  genres: string[]
  external_urls: {
    spotify: string
  }
}

interface SpotifyTrack {
  id: string
  name: string
  album: {
    name: string
    images: Array<{
      url: string
      height: number
      width: number
    }>
    release_date: string
  }
  external_urls: {
    spotify: string
  }
  preview_url: string | null
}

export interface ArtistStats {
  followers: number
  popularity: number
  monthlyListeners: number | null // Not available via public API
  topTracks: Array<{
    id: string
    name: string
    albumName: string
    albumImage: string
    releaseDate: string
    spotifyUrl: string
    previewUrl: string | null
  }>
  genres: string[]
  profileImage: string
  spotifyUrl: string
  totalAlbums: number
}

// Cache for access token
let cachedToken: { token: string; expires: number } | null = null

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    console.warn("Spotify credentials not configured")
    return null
  }

  // Return cached token if still valid
  if (cachedToken && Date.now() < cachedToken.expires) {
    return cachedToken.token
  }

  try {
    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      },
      body: "grant_type=client_credentials",
      next: { revalidate: 3600 }, // Cache for 1 hour
    })

    if (!response.ok) {
      throw new Error(`Token request failed: ${response.status}`)
    }

    const data: SpotifyTokenResponse = await response.json()

    cachedToken = {
      token: data.access_token,
      expires: Date.now() + (data.expires_in - 60) * 1000, // Subtract 60s buffer
    }

    return data.access_token
  } catch (error) {
    console.error("Failed to get Spotify access token:", error)
    return null
  }
}

export async function getArtistStats(): Promise<ArtistStats | null> {
  const token = await getAccessToken()

  if (!token) {
    return null
  }

  try {
    // Fetch artist data
    const artistResponse = await fetch(`${SPOTIFY_API_BASE}/artists/${ARTIST_ID}`, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 3600 }, // Cache for 1 hour
    })

    if (!artistResponse.ok) {
      throw new Error(`Artist request failed: ${artistResponse.status}`)
    }

    const artist: SpotifyArtist = await artistResponse.json()

    // Fetch top tracks
    const tracksResponse = await fetch(
      `${SPOTIFY_API_BASE}/artists/${ARTIST_ID}/top-tracks?market=BE`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 3600 },
      }
    )

    let topTracks: SpotifyTrack[] = []
    if (tracksResponse.ok) {
      const tracksData = await tracksResponse.json()
      topTracks = tracksData.tracks || []
    }

    // Fetch albums count
    const albumsResponse = await fetch(
      `${SPOTIFY_API_BASE}/artists/${ARTIST_ID}/albums?include_groups=album,single&limit=50`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 3600 },
      }
    )

    let totalAlbums = 0
    if (albumsResponse.ok) {
      const albumsData = await albumsResponse.json()
      totalAlbums = albumsData.total || albumsData.items?.length || 0
    }

    return {
      followers: artist.followers.total,
      popularity: artist.popularity,
      monthlyListeners: null, // Not available via public API
      topTracks: topTracks.slice(0, 5).map((track) => ({
        id: track.id,
        name: track.name,
        albumName: track.album.name,
        albumImage: track.album.images[0]?.url || "",
        releaseDate: track.album.release_date,
        spotifyUrl: track.external_urls.spotify,
        previewUrl: track.preview_url,
      })),
      genres: artist.genres,
      profileImage: artist.images[0]?.url || "",
      spotifyUrl: artist.external_urls.spotify,
      totalAlbums,
    }
  } catch (error) {
    console.error("Failed to fetch artist stats:", error)
    return null
  }
}

// Format large numbers (e.g., 1234567 -> "1.2M")
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M"
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K"
  }
  return num.toString()
}
