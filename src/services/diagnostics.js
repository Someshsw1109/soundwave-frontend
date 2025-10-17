/**
 * Diagnostic Service - Tests all components of the music player
 */

import { getValidToken, searchTracks, getNewReleases } from './spotifyService'

export const runDiagnostics = async () => {
  console.log('🔍 STARTING COMPREHENSIVE DIAGNOSTICS...')
  console.log('=' .repeat(60))
  
  const results = {
    timestamp: new Date().toISOString(),
    tests: {}
  }
  
  try {
    // Test 1: Check Environment Variables
    console.log('\n1️⃣ Testing Environment Variables...')
    const clientIdExists = !!process.env.REACT_APP_SPOTIFY_CLIENT_ID
    const clientSecretExists = !!process.env.REACT_APP_SPOTIFY_CLIENT_SECRET
    const redirectUriExists = !!process.env.REACT_APP_SPOTIFY_REDIRECT_URI
    
    results.tests.environment = {
      clientIdExists,
      clientSecretExists,
      redirectUriExists,
      passed: clientIdExists && clientSecretExists && redirectUriExists
    }
    
    console.log('   CLIENT_ID exists:', clientIdExists)
    console.log('   CLIENT_SECRET exists:', clientSecretExists)
    console.log('   REDIRECT_URI exists:', redirectUriExists)
    console.log('   ✅ Environment Variables:', results.tests.environment.passed ? 'PASS' : 'FAIL')
    
    // Test 2: Get Access Token
    console.log('\n2️⃣ Testing Spotify Authentication...')
    const token = await getValidToken()
    results.tests.authentication = {
      tokenObtained: !!token,
      tokenLength: token ? token.length : 0,
      passed: !!token
    }
    
    console.log('   Token obtained:', !!token)
    console.log('   Token length:', token ? token.length : 0)
    console.log('   ✅ Authentication:', results.tests.authentication.passed ? 'PASS' : 'FAIL')
    
    if (!token) {
      throw new Error('Failed to get access token - stopping diagnostics')
    }
    
    // Test 3: Search for Trending Songs
    console.log('\n3️⃣ Testing Song Search (Trending)...')
    try {
      const trendingSongs = await getNewReleases()
      results.tests.trendingSearch = {
        totalSongs: trendingSongs.length,
        songsWithPreviews: trendingSongs.filter(s => s.url).length,
        songsWithoutPreviews: trendingSongs.filter(s => !s.url).length,
        passed: trendingSongs.length > 0
      }
      
      console.log('   Total songs:', trendingSongs.length)
      console.log('   Songs with previews:', trendingSongs.filter(s => s.url).length)
      console.log('   Songs without previews:', trendingSongs.filter(s => !s.url).length)
      
      if (trendingSongs.length > 0) {
        console.log('\n   Sample Songs:')
        trendingSongs.slice(0, 3).forEach((song, idx) => {
          console.log(`     ${idx + 1}. ${song.title} by ${song.artist} - Preview: ${song.url ? '✅' : '❌'}`)
        })
      }
      
      console.log('   ✅ Trending Search:', results.tests.trendingSearch.passed ? 'PASS' : 'FAIL')
    } catch (err) {
      console.error('   ❌ Trending Search: FAIL -', err.message)
      results.tests.trendingSearch = { passed: false, error: err.message }
    }
    
    // Test 4: Search for Specific Songs
    console.log('\n4️⃣ Testing Song Search (Query: "pop music")...')
    try {
      const searchResults = await searchTracks('pop music')
      results.tests.querySearch = {
        totalSongs: searchResults.length,
        songsWithPreviews: searchResults.filter(s => s.url).length,
        songsWithoutPreviews: searchResults.filter(s => !s.url).length,
        passed: searchResults.length > 0
      }
      
      console.log('   Total songs:', searchResults.length)
      console.log('   Songs with previews:', searchResults.filter(s => s.url).length)
      console.log('   Songs without previews:', searchResults.filter(s => !s.url).length)
      
      if (searchResults.length > 0) {
        console.log('\n   Sample Songs:')
        searchResults.slice(0, 3).forEach((song, idx) => {
          console.log(`     ${idx + 1}. ${song.title} by ${song.artist} - Preview: ${song.url ? '✅' : '❌'}`)
        })
      }
      
      console.log('   ✅ Query Search:', results.tests.querySearch.passed ? 'PASS' : 'FAIL')
    } catch (err) {
      console.error('   ❌ Query Search: FAIL -', err.message)
      results.tests.querySearch = { passed: false, error: err.message }
    }
    
    // Test 5: Test Preview URL Validity
    console.log('\n5️⃣ Testing Preview URL Validity...')
    try {
      const songs = await getNewReleases()
      const songsWithPreviews = songs.filter(s => s.url)
      
      if (songsWithPreviews.length === 0) {
        console.log('   ⚠️ No songs with previews found')
        results.tests.previewUrls = {
          tested: 0,
          passed: 0,
          failed: 0,
          passed: false
        }
      } else {
        const testSong = songsWithPreviews[0]
        console.log(`   Testing preview URL for: ${testSong.title}`)
        console.log('   URL:', testSong.url.substring(0, 100) + '...')
        
        try {
          const previewResponse = await fetch(testSong.url, {
            method: 'HEAD',
            mode: 'cors'
          })
          
          const previewWorks = previewResponse.ok || previewResponse.status === 206
          results.tests.previewUrls = {
            tested: 1,
            passed: previewWorks ? 1 : 0,
            failed: previewWorks ? 0 : 1,
            statusCode: previewResponse.status,
            passed: previewWorks
          }
          
          console.log('   Response status:', previewResponse.status)
          console.log('   ✅ Preview URL:', previewWorks ? 'PASS' : 'FAIL')
        } catch (err) {
          console.error('   ❌ CORS or fetch error:', err.message)
          results.tests.previewUrls = {
            tested: 1,
            passed: 0,
            failed: 1,
            error: err.message,
            passed: false
          }
        }
      }
    } catch (err) {
      console.error('   ❌ Preview URL test: FAIL -', err.message)
      results.tests.previewUrls = { passed: false, error: err.message }
    }
    
    // Summary
    console.log('\n' + '='.repeat(60))
    console.log('📊 DIAGNOSTICS SUMMARY')
    console.log('='.repeat(60))
    
    const allTests = Object.values(results.tests)
    const passedTests = allTests.filter(t => t.passed).length
    const totalTests = allTests.length
    
    console.log(`Passed: ${passedTests}/${totalTests} tests`)
    
    Object.entries(results.tests).forEach(([name, test]) => {
      const status = test.passed ? '✅' : '❌'
      console.log(`${status} ${name}`)
    })
    
    console.log('\n🎵 If all tests pass, the player should work!')
    console.log('If preview URLs fail, try using a different browser or check CORS settings.')
    
  } catch (error) {
    console.error('❌ Diagnostics failed:', error.message)
    results.error = error.message
  }
  
  console.log('\n' + '='.repeat(60))
  console.log('Full Results:', results)
  return results
}

// Function to test if an audio element can play a specific URL
export const testAudioPlayback = async (previewUrl) => {
  return new Promise((resolve) => {
    console.log('🎵 Testing audio playback for URL:', previewUrl.substring(0, 50) + '...')
    
    const audio = new Audio()
    audio.crossOrigin = 'anonymous'
    
    const timeoutId = setTimeout(() => {
      audio.pause()
      resolve({
        success: false,
        reason: 'Timeout - audio did not load in 10 seconds',
        url: previewUrl
      })
    }, 10000)
    
    audio.oncanplay = () => {
      clearTimeout(timeoutId)
      audio.pause()
      console.log('✅ Audio can play!')
      resolve({
        success: true,
        reason: 'Audio loaded and can play',
        url: previewUrl,
        duration: audio.duration
      })
    }
    
    audio.onerror = (e) => {
      clearTimeout(timeoutId)
      console.error('❌ Audio error:', e)
      resolve({
        success: false,
        reason: 'Audio load error: ' + (audio.error?.message || 'Unknown'),
        url: previewUrl,
        errorCode: audio.error?.code
      })
    }
    
    audio.onloadstart = () => {
      console.log('🔄 Audio loadstart')
    }
    
    audio.src = previewUrl
    audio.load()
  })
}