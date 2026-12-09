import { Howl } from 'howler'

const MUSIC_PREF_KEY = 'nurdan_damla_music_pref_v1'
const DEFAULT_AUDIO_SRC = '/audio/library-ambient.wav'

interface MusicPreference {
  muted: boolean
  volume: number
}

let howlInstance: Howl | null = null

function loadPreference(): MusicPreference {
  if (!import.meta.client) {
    return { muted: false, volume: 0.38 }
  }
  try {
    const raw = window.sessionStorage.getItem(MUSIC_PREF_KEY)
    if (!raw) return { muted: false, volume: 0.38 }
    const parsed = JSON.parse(raw) as Partial<MusicPreference>
    return {
      muted: Boolean(parsed.muted),
      volume:
        typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1
          ? parsed.volume
          : 0.38,
    }
  } catch {
    return { muted: false, volume: 0.38 }
  }
}

function savePreference(pref: MusicPreference): void {
  if (!import.meta.client) return
  try {
    window.sessionStorage.setItem(MUSIC_PREF_KEY, JSON.stringify(pref))
  } catch {
    // Ignore storage errors
  }
}

export function useBackgroundMusic() {
  const isPlaying = useState<boolean>('music:isPlaying', () => false)
  const isUnlocked = useState<boolean>('music:isUnlocked', () => false)
  const volume = useState<number>('music:volume', () => 0.38)
  const hasError = useState<boolean>('music:hasError', () => false)

  const ensureHowl = (): Howl | null => {
    if (!import.meta.client) return null
    if (howlInstance) return howlInstance

    const pref = loadPreference()
    volume.value = pref.volume

    howlInstance = new Howl({
      src: [DEFAULT_AUDIO_SRC],
      loop: true,
      volume: 0,
      preload: true,
      html5: false,
      onplay: () => {
        isPlaying.value = true
        hasError.value = false
      },
      onpause: () => {
        isPlaying.value = false
      },
      onstop: () => {
        isPlaying.value = false
      },
      onloaderror: () => {
        hasError.value = true
        isPlaying.value = false
      },
      onplayerror: () => {
        isPlaying.value = false
        howlInstance?.once('unlock', () => {
          howlInstance?.play()
        })
      },
    })

    return howlInstance
  }

  /**
   * Starts music strictly after explicit user gesture ("Kutubxonaga kirish").
   * Respects saved session mute/volume preferences.
   */
  const startAfterInteraction = (): void => {
    if (!import.meta.client) return
    isUnlocked.value = true
    const pref = loadPreference()
    volume.value = pref.volume

    const sound = ensureHowl()
    if (!sound) return

    if (pref.muted) {
      isPlaying.value = false
      return
    }

    if (!sound.playing()) {
      sound.volume(0)
      sound.play()
      sound.fade(0, volume.value, 1800)
    }
  }

  const play = (): void => {
    const sound = ensureHowl()
    if (!sound) return
    isUnlocked.value = true
    if (!sound.playing()) {
      sound.volume(0)
      sound.play()
      sound.fade(0, volume.value, 700)
    }
    savePreference({ muted: false, volume: volume.value })
  }

  const pause = (): void => {
    if (!howlInstance) return
    if (howlInstance.playing()) {
      howlInstance.fade(volume.value, 0, 350)
      window.setTimeout(() => {
        howlInstance?.pause()
      }, 360)
    }
    isPlaying.value = false
    savePreference({ muted: true, volume: volume.value })
  }

  const togglePlay = (): void => {
    if (isPlaying.value) {
      pause()
    } else {
      play()
    }
  }

  const setVolume = (nextVolume: number): void => {
    const clamped = Math.max(0, Math.min(1, Number(nextVolume)))
    volume.value = clamped
    if (howlInstance) {
      howlInstance.volume(clamped)
    }
    savePreference({ muted: !isPlaying.value, volume: clamped })
  }

  return {
    isPlaying: readonly(isPlaying),
    isUnlocked: readonly(isUnlocked),
    volume: readonly(volume),
    hasError: readonly(hasError),
    startAfterInteraction,
    play,
    pause,
    togglePlay,
    setVolume,
  }
}
