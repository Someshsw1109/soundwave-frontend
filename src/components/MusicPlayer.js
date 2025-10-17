import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Play, Pause, SkipBack, SkipForward, Volume2, Music as MusicIcon, Download, X, List } from 'lucide-react'

export default function MusicPlayer({ user, onLogout, currentSong, playlist, onSongSelect }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [showPlaylist, setShowPlaylist] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const audioRef = useRef(null)
  const navigate = useNavigate()

  // Default song to play if none selected
  const defaultSong = {
    id: '1',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: '3:20',
    image: 'https://via.placeholder.com/300?text=Blinding+Lights',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  }

  const songToPlay = currentSong || defaultSong
  const allSongs = playlist.length > 0 ? playlist : [defaultSong]

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  // Auto-load new song when selected
  const playNext = useCallback(() => {
    setIsPlaying(false)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setCurrentIndex((prevIndex) => {
      const nextIndex = prevIndex < allSongs.length - 1 ? prevIndex + 1 : 0
      onSongSelect(allSongs[nextIndex])
      return nextIndex
    })
  }, [allSongs, onSongSelect])

  const playPrevious = useCallback(() => {
    setIsPlaying(false)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setCurrentIndex((prevIndex) => {
      const prevIndexValue = prevIndex > 0 ? prevIndex - 1 : allSongs.length - 1
      onSongSelect(allSongs[prevIndexValue])
      return prevIndexValue
    })
  }, [allSongs, onSongSelect])

  useEffect(() => {
    if (audioRef.current) {
      console.log('Loading song:', songToPlay)
      audioRef.current.load()
      setCurrentTime(0)
    }
  }, [songToPlay])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime)
    const handleLoadedMetadata = () => {
      console.log('✅ Audio metadata loaded:', { 
        duration: audio.duration,
        currentSrc: audio.src 
      })
      setDuration(audio.duration)
    }
    const handleEnded = () => {
      console.log('⏭️ Song ended, playing next')
      setIsPlaying(false)
      playNext()
    }
    const handleError = () => {
      const errorMsg = audio.error?.message || 'Unknown error'
      const errorCode = audio.error?.code || 'Unknown'
      console.error('❌ Audio error:', { 
        code: errorCode,
        message: errorMsg,
        src: audio.src
      })
      setIsPlaying(false)
    }
    
    const handleLoadStart = () => {
      console.log('🔄 Audio loading started for:', songToPlay.title)
    }
    
    const handleCanPlay = () => {
      console.log('✅ Audio can play:', songToPlay.title)
    }

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)
    audio.addEventListener('loadstart', handleLoadStart)
    audio.addEventListener('canplay', handleCanPlay)

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('loadstart', handleLoadStart)
      audio.removeEventListener('canplay', handleCanPlay)
    }
  }, [playNext, songToPlay.title])

  const togglePlayPause = () => {
    if (audioRef.current) {
      try {
        console.log('🎵 Toggle play/pause. State:', { 
          isPlaying, 
          songURL: songToPlay.url,
          songTitle: songToPlay.title,
          audioSrc: audioRef.current.src
        })
        
        if (isPlaying) {
          audioRef.current.pause()
          setIsPlaying(false)
          console.log('⏸️ Paused')
        } else {
          // Check if URL exists
          if (!songToPlay.url) {
            console.error('❌ No preview URL available for this song')
            alert('❌ Preview not available for this song. Try another one!')
            return
          }
          
          // Log audio element state
          console.log('🔊 Audio element state:', {
            readyState: audioRef.current.readyState,
            networkState: audioRef.current.networkState,
            error: audioRef.current.error?.message || 'None'
          })
          
          const playPromise = audioRef.current.play()
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                console.log('✅ Audio playing successfully')
                setIsPlaying(true)
              })
              .catch((error) => {
                console.error('❌ Play error:', error)
                console.error('Error code:', error.code)
                console.error('Error message:', error.message)
                setIsPlaying(false)
                alert(`❌ Playback error: ${error.message}. This preview may be unavailable.`)
              })
          } else {
            setIsPlaying(true)
          }
        }
      } catch (error) {
        console.error('❌ Toggle play/pause error:', error)
        alert(`❌ Error: ${error.message}`)
      }
    }
  }

  const handleProgressChange = (e) => {
    if (audioRef.current && !isNaN(duration)) {
      const newTime = parseFloat(e.target.value)
      audioRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const formatTime = (time) => {
    if (!time || isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = songToPlay.url
    link.download = `${songToPlay.artist} - ${songToPlay.title}.mp3`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col">
      {/* Header */}
      <header className="bg-gray-800 bg-opacity-50 backdrop-blur-md border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/browse')}
            className="text-purple-400 hover:text-purple-300 font-semibold"
          >
            ← Back to Browse
          </button>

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
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Player */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-2xl">
          {/* Album Art */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="w-80 h-80 bg-gradient-to-br from-purple-600 to-gray-800 rounded-lg shadow-2xl overflow-hidden">
                <img
                  src={songToPlay.image}
                  alt={songToPlay.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full shadow-lg flex items-center justify-center">
                <MusicIcon className="w-10 h-10 text-white" />
              </div>
            </div>
          </div>

          {/* Song Info */}
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-white mb-2">{songToPlay.title}</h2>
            <p className="text-xl text-purple-300 mb-1">{songToPlay.artist}</p>
            <p className="text-gray-400">{songToPlay.album}</p>
          </div>

          {/* Audio Element */}
          <audio
            ref={audioRef}
            src={songToPlay.url || ''}
            preload="metadata"
            crossOrigin="anonymous"
            onPlay={() => {
              console.log('▶️ Play event fired')
              setIsPlaying(true)
            }}
            onPause={() => {
              console.log('⏸️ Pause event fired')
              setIsPlaying(false)
            }}
            onLoadStart={() => console.log('🔄 Audio loadstart')}
            onCanPlay={() => console.log('✅ Audio canplay')}
            onCanPlayThrough={() => console.log('✅ Audio canplaythrough')}
            onLoadedMetadata={() => console.log('✅ Audio loadedmetadata')}
            onError={(e) => {
              console.error('❌ Audio error event:', {
                type: e.type,
                error: audioRef.current?.error,
                src: audioRef.current?.src
              })
            }}
          />

          {/* Progress Bar */}
          <div className="mb-8">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleProgressChange}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-gray-400 text-sm mt-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center space-x-6 mb-8">
            {/* Volume Control */}
            <div className="flex items-center space-x-2">
              <Volume2 className="w-5 h-5 text-gray-400" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-20 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Main Controls */}
            <button
              onClick={playPrevious}
              className="bg-gray-700 hover:bg-gray-600 text-white p-3 rounded-full transition-colors"
            >
              <SkipBack className="w-6 h-6" />
            </button>

            <button
              onClick={togglePlayPause}
              className="bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-full transition-colors shadow-lg"
            >
              {isPlaying ? (
                <Pause className="w-8 h-8 fill-white" />
              ) : (
                <Play className="w-8 h-8 fill-white" />
              )}
            </button>

            <button
              onClick={playNext}
              className="bg-gray-700 hover:bg-gray-600 text-white p-3 rounded-full transition-colors"
            >
              <SkipForward className="w-6 h-6" />
            </button>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Utility Buttons */}
            <button
              onClick={handleDownload}
              className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition-colors"
            >
              <Download className="w-6 h-6" />
            </button>

            <button
              onClick={() => setShowPlaylist(!showPlaylist)}
              className="bg-gray-700 hover:bg-gray-600 text-white p-3 rounded-full transition-colors relative"
            >
              <List className="w-6 h-6" />
              {playlist.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                  {playlist.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </main>

      {/* Playlist Sidebar */}
      {showPlaylist && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center md:justify-end">
          <div className="bg-gray-800 w-full md:w-96 h-screen md:h-auto md:rounded-lg shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white">Playlist ({playlist.length})</h3>
              <button
                onClick={() => setShowPlaylist(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Songs List */}
            <div className="flex-1 overflow-y-auto">
              {playlist.length === 0 ? (
                <div className="p-4 text-gray-400 text-center">No songs in playlist</div>
              ) : (
                <div className="divide-y divide-gray-700">
                  {playlist.map((song, index) => (
                    <div
                      key={song.id}
                      onClick={() => {
                        onSongSelect(song)
                        setCurrentIndex(index)
                      }}
                      className={`p-4 cursor-pointer hover:bg-gray-700 transition-colors ${
                        currentSong?.id === song.id ? 'bg-purple-600 bg-opacity-30' : ''
                      }`}
                    >
                      <p className="font-semibold text-white truncate">{song.title}</p>
                      <p className="text-gray-400 text-sm truncate">{song.artist}</p>
                      <p className="text-gray-500 text-xs mt-1">{song.duration}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}