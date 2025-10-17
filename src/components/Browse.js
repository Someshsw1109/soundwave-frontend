import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Search, Play, Download, Plus, Music as MusicIcon, AlertCircle, Bug } from 'lucide-react'
import { searchTracks, getNewReleases } from '../services/spotifyService'
import { runDiagnostics, testAudioPlayback } from '../services/diagnostics'

export default function Browse({ user, onLogout, onSongSelect, onAddToPlaylist, currentSong }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredSongs, setFilteredSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('trending') // 'trending' or 'search'
  const navigate = useNavigate()

  // Load trending songs from Spotify on component mount
  useEffect(() => {
    loadTrendingSongs()
  }, [])

  const loadTrendingSongs = async () => {
    setLoading(true)
    setError(null)
    try {
      console.log('📊 Loading trending songs...')
      const releases = await getNewReleases()
      console.log('📊 Trending songs loaded:', {
        total: releases.length,
        withPreviews: releases.filter(s => s.url).length,
        withoutPreviews: releases.filter(s => !s.url).length
      })
      setFilteredSongs(releases)
      setActiveTab('trending')
    } catch (err) {
      console.error('❌ Error loading trending songs:', err)
      setError('Failed to load trending songs. Please try again.')
      setFilteredSongs([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (searchQuery.trim() === '') {
      loadTrendingSongs()
      return
    }

    setLoading(true)
    setError(null)
    setActiveTab('search')

    try {
      const results = await searchTracks(searchQuery)
      setFilteredSongs(results)
    } catch (err) {
      console.error('Error searching tracks:', err)
      setError('Search failed. Please try again.')
      setFilteredSongs([])
    } finally {
      setLoading(false)
    }
  }



  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  const handleDownload = (song) => {
    // Check if preview URL is available
    if (!song.url) {
      alert('Download not available for this song (no preview available)')
      return
    }

    // Create a temporary link and trigger download
    const link = document.createElement('a')
    link.href = song.url
    link.download = `${song.artist} - ${song.title}.mp3`
    link.crossOrigin = 'anonymous'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handlePlaySong = (song) => {
    onSongSelect(song)
    navigate('/player')
  }

  const runDiagnosticTest = async () => {
    console.log('🚀 Running full diagnostic suite...')
    const results = await runDiagnostics()
    
    // Also test the first playable song
    if (filteredSongs && filteredSongs.length > 0) {
      const firstPlayable = filteredSongs.find(s => s.url)
      if (firstPlayable) {
        console.log('\n🎵 Testing audio playback for first song with preview...')
        const playbackTest = await testAudioPlayback(firstPlayable.url)
        console.log('Playback test result:', playbackTest)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="bg-gray-800 bg-opacity-50 backdrop-blur-md border-b border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <MusicIcon className="w-8 h-8 text-purple-500 mr-2" />
            <h1 className="text-2xl font-bold text-white">SoundWave</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-white font-semibold">{user?.name}</p>
              <p className="text-gray-400 text-sm">{user?.email}</p>
            </div>
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-10 h-10 rounded-full"
            />
            <button
              onClick={runDiagnosticTest}
              title="Run diagnostic tests (check browser console)"
              className="bg-yellow-600 hover:bg-yellow-700 text-white p-2 rounded-md transition-colors flex items-center space-x-2"
            >
              <Bug className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search songs, artists, albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-800 text-white placeholder-gray-500 rounded-lg pl-10 pr-14 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              className="absolute right-3 top-2.5 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500 bg-opacity-20 border border-red-500 text-red-200 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 mr-3" />
            {error}
          </div>
        )}

        {/* Songs Grid */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <div className="text-gray-400">Loading songs...</div>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-white mb-6">
              {activeTab === 'search' && searchQuery
                ? `Search Results for "${searchQuery}" (${filteredSongs.length})`
                : 'New Releases & Trending'}
            </h2>

            {filteredSongs.length === 0 ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <MusicIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <div className="text-gray-400">
                    {activeTab === 'search' ? 'No songs found. Try a different search.' : 'No songs available.'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredSongs.map(song => (
                  <div
                    key={song.id}
                    className="bg-gray-800 hover:bg-gray-700 rounded-lg overflow-hidden shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/20 group"
                  >
                    {/* Image */}
                    <div className="relative overflow-hidden bg-gray-700 h-48">
                      <img
                        src={song.image}
                        alt={song.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                        <button
                          onClick={() => handlePlaySong(song)}
                          className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full transition-colors"
                          title="Play"
                        >
                          <Play className="w-5 h-5 fill-white" />
                        </button>
                        <button
                          onClick={() => {
                            handleDownload(song)
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition-colors"
                          title="Download (if available)"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => {
                            onAddToPlaylist(song)
                            alert('Added to playlist!')
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full transition-colors"
                          title="Add to playlist"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      <h3 className="font-semibold text-white truncate">{song.title}</h3>
                      <p className="text-gray-400 text-sm truncate">{song.artist}</p>
                      <p className="text-gray-500 text-xs mt-1">{song.album}</p>
                      <p className="text-gray-500 text-xs mt-2">{song.duration}</p>
                      {!song.url && (
                        <p className="text-red-400 text-xs mt-2 font-semibold">⚠️ No preview available</p>
                      )}
                      {song.url && (
                        <p className="text-green-400 text-xs mt-2">✓ Preview available</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}