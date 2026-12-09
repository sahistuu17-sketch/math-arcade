// Selectable background music.
// 'loop' is generated for this project. The others are by Tanner Helland (CC BY 4.0),
// see CREDITS.md. Only 'loop' speeds up (pitch + tempo) in fever mode and in the last seconds,
// the real recordings keep their original speed.
export const MUSIC_TRACKS = [
  { id: 'loop', name: 'Neon loop', desc: 'Built-in 8-bit loop. Speeds up when the clock runs low.', file: 'music.wav', adaptive: true, stream: false },
  { id: 'daybreak', name: 'Daybreak', desc: 'Fast and bright, about 160 BPM.', file: 'music/daybreak.mp3', adaptive: false, stream: true },
  { id: 'thugs', name: 'Thugs', desc: 'Fast and heavy, about 155 BPM.', file: 'music/thugs.mp3', adaptive: false, stream: true },
  { id: 'clowns', name: 'Clowns', desc: 'Loud and bouncy, about 120 BPM.', file: 'music/clowns.mp3', adaptive: false, stream: true },
  { id: 'defiance', name: 'Defiance', desc: 'Driving mid-tempo, about 120 BPM.', file: 'music/defiance.mp3', adaptive: false, stream: true },
  { id: 'unknown', name: 'Unknown', desc: 'Medium energy, about 130 BPM.', file: 'music/unknown.mp3', adaptive: false, stream: true },
  { id: 'fate', name: 'Fate', desc: 'Calm and quiet, good for focus.', file: 'music/fate.mp3', adaptive: false, stream: true },
]

export const MUSIC_BY_ID = Object.fromEntries(MUSIC_TRACKS.map((t) => [t.id, t]))

export const MUSIC_CREDIT = {
  artist: 'Tanner Helland',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://github.com/tannerhelland/free-music',
}
