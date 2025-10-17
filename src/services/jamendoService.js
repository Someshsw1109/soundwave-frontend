/**
 * Jamendo API Service - Free music API with NO authentication required
 * Documentation: https://developer.jamendo.com/
 */

// Get trending/popular music from Jamendo
export const getNewReleases = async () => {
  try {
    console.log('🎵 Loading songs from Jamendo API...')
    
    const response = await fetch(
      'https://api.jamendo.com/v3.0/tracks?client_id=YOUR_CLIENT_ID&format=json&limit=50&order=popularity_week'
    )

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    
    const tracks = data.results.map(track => ({
      id: track.id,
      title: track.name,
      artist: track.artist_name,
      album: track.album_name || 'Album',
      image: track.image || 'https://via.placeholder.com/150',
      duration: formatDuration(track.duration),
      url: track.audio, // Direct MP3 URL - always available!
      external_url: track.shareurl,
      hasPreview: !!track.audio
    }))

    const withAudio = tracks.filter(t => t.url).length
    console.log(`✅ Loaded ${tracks.length} tracks (${withAudio} with audio)`)
    return tracks
  } catch (error) {
    console.error('❌ Error fetching from Jamendo:', error.message)
    return []
  }
}

// Search for tracks on Jamendo
export const searchTracks = async (query) => {
  try {
    console.log('🔍 Searching Jamendo for:', query)
    
    const response = await fetch(
      `https://api.jamendo.com/v3.0/tracks?client_id=YOUR_CLIENT_ID&format=json&limit=50&search=${encodeURIComponent(query)}`
    )

    if (!response.ok) {
      throw new Error(`Search failed: ${response.status}`)
    }

    const data = await response.json()
    
    const tracks = data.results.map(track => ({
      id: track.id,
      title: track.name,
      artist: track.artist_name,
      album: track.album_name || 'Album',
      image: track.image || 'https://via.placeholder.com/150',
      duration: formatDuration(track.duration),
      url: track.audio,
      external_url: track.shareurl,
      hasPreview: !!track.audio
    }))

    const withAudio = tracks.filter(t => t.url).length
    console.log(`✅ Search found ${tracks.length} tracks (${withAudio} with audio)`)
    return tracks
  } catch (error) {
    console.error('❌ Error searching Jamendo:', error.message)
    return []
  }
}

// Get featured playlists
export const getFeaturedPlaylists = async () => {
  try {
    const response = await fetch(
      'https://api.jamendo.com/v3.0/playlists?client_id=YOUR_CLIENT_ID&format=json&limit=20'
    )

    if (!response.ok) {
      throw new Error('Failed to fetch playlists')
    }

    const data = await response.json()
    return data.results || []
  } catch (error) {
    console.error('Error fetching playlists:', error)
    return []
  }
}

// Utility function to format duration
const formatDuration = (seconds) => {
  if (!seconds) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

// For compatibility with existing code that calls getValidToken
export const getValidToken = async () => {
  // Jamendo doesn't need auth tokens - just return true
  console.log('✅ Jamendo ready (no token needed)')
  return 'jamendo_free'
}

const jamendoService = {
  getNewReleases,
  searchTracks,
  getFeaturedPlaylists,
  getValidToken
}

export default jamendoService