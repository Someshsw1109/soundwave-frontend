const CLIENT_ID = process.env.REACT_APP_SPOTIFY_CLIENT_ID
const CLIENT_SECRET = process.env.REACT_APP_SPOTIFY_CLIENT_SECRET
const REDIRECT_URI = process.env.REACT_APP_SPOTIFY_REDIRECT_URI

// Redirect user to Spotify login
export const redirectToSpotifyLogin = () => {
  const scopes = [
    'streaming',
    'user-read-private',
    'user-read-email',
    'user-library-read',
    'user-top-read'
  ]
  
  const authUrl = new URL('https://accounts.spotify.com/authorize')
  authUrl.searchParams.append('client_id', CLIENT_ID)
  authUrl.searchParams.append('response_type', 'code')
  authUrl.searchParams.append('redirect_uri', REDIRECT_URI)
  authUrl.searchParams.append('scope', scopes.join(' '))
  
  window.location.href = authUrl.toString()
}

// Exchange authorization code for access token
export const exchangeCodeForToken = async (code) => {
  try {
    console.log('🔄 Exchanging authorization code for access token...')
    
    if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
      throw new Error('Missing Spotify configuration in environment variables')
    }
    
    const auth = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: REDIRECT_URI
      }).toString()
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`Spotify token exchange failed: ${response.status} - ${errorData.error_description || errorData.error}`)
    }

    const data = await response.json()
    localStorage.setItem('spotify_token', data.access_token)
    localStorage.setItem('spotify_token_expires', Date.now() + data.expires_in * 1000)
    localStorage.setItem('spotify_refresh_token', data.refresh_token)
    console.log('✅ Access token obtained, expires in:', data.expires_in, 'seconds')
    return data.access_token
  } catch (error) {
    console.error('❌ Error exchanging code for token:', error.message)
    return null
  }
}

// Refresh access token using refresh token
export const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem('spotify_refresh_token')
    if (!refreshToken) throw new Error('No refresh token available')
    
    console.log('🔄 Refreshing access token...')
    
    const auth = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken
      }).toString()
    })

    if (!response.ok) {
      throw new Error('Token refresh failed')
    }

    const data = await response.json()
    localStorage.setItem('spotify_token', data.access_token)
    localStorage.setItem('spotify_token_expires', Date.now() + data.expires_in * 1000)
    console.log('✅ Token refreshed')
    return data.access_token
  } catch (error) {
    console.error('❌ Error refreshing token:', error.message)
    localStorage.removeItem('spotify_token')
    localStorage.removeItem('spotify_refresh_token')
    return null
  }
}

// Get cached token or refresh if expired
export const getValidToken = async () => {
  const token = localStorage.getItem('spotify_token')
  const expires = localStorage.getItem('spotify_token_expires')

  if (token && expires && Date.now() < parseInt(expires)) {
    return token
  }

  // Token expired or missing, try to refresh
  return await refreshAccessToken()
}

// Search for songs
export const searchTracks = async (query) => {
  try {
    console.log('🔍 Searching for:', query)
    const token = await getValidToken()
    if (!token) throw new Error('No access token available')

    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=50`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Search failed: ${response.status}`)
    }

    const data = await response.json()
    const tracks = data.tracks.items.map(track => ({
      id: track.id,
      title: track.name,
      artist: track.artists[0]?.name || 'Unknown',
      album: track.album?.name || 'Unknown',
      image: track.album?.images[0]?.url || 'https://via.placeholder.com/150',
      duration: formatDuration(track.duration_ms),
      url: track.preview_url, // Will be null if no preview available
      external_url: track.external_urls?.spotify,
      hasPreview: !!track.preview_url
    }))
    
    const previewCount = tracks.filter(t => t.url).length
    console.log(`✅ Search "${query}": ${tracks.length} total tracks (${previewCount} with previews)`)
    
    // Log sample tracks
    if (tracks.length > 0) {
      console.log('Sample track:', {
        title: tracks[0].title,
        artist: tracks[0].artist,
        hasPreview: tracks[0].hasPreview,
        previewUrl: tracks[0].url ? tracks[0].url.substring(0, 50) + '...' : 'null'
      })
    }
    
    return tracks
  } catch (error) {
    console.error('❌ Error searching tracks:', error.message)
    return []
  }
}

// Get featured playlists
export const getFeaturedPlaylists = async () => {
  try {
    const token = await getValidToken()
    if (!token) throw new Error('No access token')

    const response = await fetch(
      'https://api.spotify.com/v1/browse/featured-playlists?limit=20',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error('Failed to fetch playlists')
    }

    const data = await response.json()
    return data.playlists.items
  } catch (error) {
    console.error('Error fetching playlists:', error)
    return []
  }
}

// Get tracks from a playlist
export const getPlaylistTracks = async (playlistId) => {
  try {
    const token = await getValidToken()
    if (!token) throw new Error('No access token')

    const response = await fetch(
      `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=50`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error('Failed to fetch playlist tracks')
    }

    const data = await response.json()
    const tracks = data.items
      .filter(item => item.track) // Only valid tracks
      .map(item => {
        const track = item.track
        return {
          id: track.id,
          title: track.name,
          artist: track.artists[0]?.name || 'Unknown',
          album: track.album?.name || 'Unknown',
          image: track.album?.images[0]?.url || 'https://via.placeholder.com/150',
          duration: formatDuration(track.duration_ms),
          url: track.preview_url, // Will be null if no preview available
          external_url: track.external_urls?.spotify
        }
      })
    
    console.log(`Playlist: Loaded ${tracks.length} total tracks (${tracks.filter(t => t.url).length} with previews)`)
    return tracks
  } catch (error) {
    console.error('Error fetching playlist tracks:', error)
    return []
  }
}

// Get new releases with playable tracks
export const getNewReleases = async () => {
  try {
    const token = await getValidToken()
    if (!token) throw new Error('No access token')

    // Search for popular songs that HAVE preview URLs
    // Using specific popular tracks/artists that are known to have previews
    const searchQueries = [
      'artist:The Weeknd',
      'artist:Taylor Swift',
      'artist:Drake',
      'artist:Billie Eilish',
      'artist:Ed Sheeran',
      'artist:Ariana Grande',
      'artist:Dua Lipa',
      'artist:The Weeknd',
    ]
    
    let allTracks = []
    
    // Try multiple search queries to get a good mix
    for (const query of searchQueries) {
      try {
        const response = await fetch(
          `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=50`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        )

        if (response.ok) {
          const data = await response.json()
          const tracksWithPreview = data.tracks.items.filter(t => t.preview_url)
          console.log(`🎵 Query "${query}": ${data.tracks.items.length} total, ${tracksWithPreview.length} with previews`)
          
          // DEBUG: Log first track to see what fields we're getting
          if (data.tracks.items.length > 0) {
            const firstTrack = data.tracks.items[0]
            console.log(`   📋 First track raw data:`, firstTrack)
            console.log(`   📋 Has preview_url field?`, 'preview_url' in firstTrack)
            console.log(`   📋 preview_url value:`, firstTrack.preview_url)
          }
          
          allTracks = allTracks.concat(data.tracks.items)
        }
      } catch (err) {
        console.warn(`Error fetching for query "${query}":`, err)
      }
    }
    
    // Remove duplicates and return tracks
    const seen = new Set()
    const tracks = allTracks
      .filter(track => {
        if (seen.has(track.id)) return false
        seen.add(track.id)
        return true
      })
      .slice(0, 50)
      .map(track => ({
        id: track.id,
        title: track.name,
        artist: track.artists[0]?.name || 'Unknown',
        album: track.album?.name || 'Unknown',
        image: track.album?.images[0]?.url || 'https://via.placeholder.com/150',
        duration: formatDuration(track.duration_ms),
        url: track.preview_url, // Will be null if no preview available
        external_url: track.external_urls?.spotify
      }))

    const previewCount = tracks.filter(t => t.url).length
    console.log(`Loaded ${tracks.length} total trending tracks (${previewCount} with previews)`)
    return tracks
  } catch (error) {
    console.error('Error fetching new releases:', error)
    return []
  }
}

// Utility function to format duration
const formatDuration = (milliseconds) => {
  if (!milliseconds) return '0:00'
  const totalSeconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
}

const spotifyService = {
  redirectToSpotifyLogin,
  exchangeCodeForToken,
  refreshAccessToken,
  getValidToken,
  searchTracks,
  getFeaturedPlaylists,
  getPlaylistTracks,
  getNewReleases
}

export default spotifyService