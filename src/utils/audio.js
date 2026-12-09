// Sound + music manager built on Howler.js.
// Sound effects and the built-in loop are generated (see public/audio).
// The other music tracks are CC BY 4.0, see CREDITS.md.
import { Howl } from 'howler'
import { MUSIC_BY_ID } from '../data/music.js'

const BASE = `${import.meta.env.BASE_URL}audio/`
const cache = new Map()
const tracks = new Map()
let settings = { sfx: true, music: true, haptics: true }
let current = null // { id, howl, adaptive }
let previewTimer = null

function sfx(name) {
  if (!cache.has(name)) {
    cache.set(name, new Howl({ src: [`${BASE}${name}.wav`], preload: true }))
  }
  return cache.get(name)
}

function trackHowl(id) {
  const info = MUSIC_BY_ID[id] ?? MUSIC_BY_ID.loop
  if (!tracks.has(info.id)) {
    tracks.set(
      info.id,
      new Howl({ src: [`${BASE}${info.file}`], loop: true, volume: 0.35, html5: info.stream, preload: !info.stream }),
    )
  }
  return { info, howl: tracks.get(info.id) }
}

export function configureAudio(next) {
  settings = { ...settings, ...next }
  if (current) current.howl.mute(!settings.music)
}

export function preloadAudio(pack) {
  ;['tick', 'alarm', 'gameover', 'coin', 'click', 'freeze', 'fever', 'skip', 'streak5', 'ten', 'streak20', 'streak30', 'boss', 'levelup', 'newbest', 'broken', `${pack}_correct`, `${pack}_wrong`].forEach(sfx)
}

export function play(name, { rate = 1, volume = 1 } = {}) {
  if (!settings.sfx) return
  const howl = sfx(name)
  const id = howl.play()
  howl.rate(rate, id)
  howl.volume(volume, id)
}

// The pitch climbs with the streak, so you can hear that you are on a roll.
export function playCorrect(pack, streak) {
  play(`${pack}_correct`, { rate: Math.min(1 + streak * 0.04, 1.9) })
}

export function playWrong(pack) {
  play(`${pack}_wrong`)
}

function halt() {
  if (previewTimer) {
    clearTimeout(previewTimer)
    previewTimer = null
  }
  if (current) {
    current.howl.stop()
    current.howl.rate(1)
    current = null
  }
}

export function startMusic(trackId = 'loop') {
  halt()
  const { info, howl } = trackHowl(trackId)
  howl.mute(!settings.music)
  howl.rate(1)
  howl.stop()
  howl.play()
  current = { id: info.id, howl, adaptive: info.adaptive }
}

export function setMusicRate(rate) {
  if (current?.adaptive) current.howl.rate(rate)
}

export function stopMusic() {
  halt()
}

// Short preview for the track picker (plays even if the music toggle is off)
export function previewMusic(trackId, ms = 9000) {
  halt()
  const { info, howl } = trackHowl(trackId)
  howl.mute(false)
  howl.rate(1)
  howl.stop()
  howl.play()
  current = { id: info.id, howl, adaptive: false, preview: true }
  previewTimer = setTimeout(() => {
    if (current?.preview) halt()
  }, ms)
}

export function isPreviewing(trackId) {
  return Boolean(current?.preview && current.id === trackId)
}

export function buzz(pattern) {
  if (settings.haptics && typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(pattern)
  }
}
