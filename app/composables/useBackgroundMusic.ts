import { Howl } from 'howler'

const MUSIC_PREF_KEY = 'nurdan_damla_music_pref_v1'
const DEFAULT_AUDIO_SRC = '/audio/library-ambient.wav'

interface MusicPreference {
  muted: boolean
  volume: number
}

let howlInstance: Howl | null = null
let userExplicitlyPaused = false
let fallbackListenersAttached = false

function loadPreference(): MusicPreference {
  if (!import.meta.client) {
    return { muted: false, volume: 0.42 }
  }
  try {
    const raw = window.sessionStorage.getItem(MUSIC_PREF_KEY)
    if (!raw) return { muted: false, volume: 0.42 }
    const parsed = JSON.parse(raw) as Partial<MusicPreference>
    return {
      muted: Boolean(parsed.muted),
      volume:
        typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1
          ? parsed.volume
          : 0.42,
    }
  } catch {
    return { muted: false, volume: 0.42 }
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
  const volume = useState<number>('music:volume', () => 0.42)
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
        isUnlocked.value = true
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
          if (!userExplicitlyPaused && !loadPreference().muted) {
            howlInstance?.volume(0)
            howlInstance?.play()
            howlInstance?.fade(0, volume.value, 1400)
          }
        })
      },
    })

    return howlInstance
  }

  const detachFallbackListeners = () => {
    if (!import.meta.client || !fallbackListenersAttached) return
    fallbackListenersAttached = false
    window.removeEventListener('pointerdown', handleFirstInteraction)
    window.removeEventListener('touchstart', handleFirstInteraction)
    window.removeEventListener('keydown', handleFirstInteraction)
  }

  const handleFirstInteraction = () => {
    detachFallbackListeners()
    if (userExplicitlyPaused) return
    startAfterInteraction()
  }

  /**
   * Attempts immediate autoplay on entry; if blocked by mobile Safari/Chrome/Telegram
   * autoplay policy, attaches a silent one-time listener so the very first tap starts music.
   */
  const tryAutoStart = (): void => {
    if (!import.meta.client) return
    const pref = loadPreference()
    volume.value = pref.volume
    if (pref.muted || userExplicitlyPaused) return

    const sound = ensureHowl()
    if (!sound) return

    if (!sound.playing()) {
      sound.volume(0)
      sound.play()
      sound.fade(0, volume.value, 1600)
    }

    if (!fallbackListenersAttached) {
      fallbackListenersAttached = true
      window.addEventListener('pointerdown', handleFirstInteraction, { passive: true })
      window.addEventListener('touchstart', handleFirstInteraction, { passive: true })
      window.addEventListener('keydown', handleFirstInteraction, { passive: true })
    }
  }

  /**
   * Starts music synchronously inside a user tap/click gesture (100% iOS/Android safe).
   */
  const startAfterInteraction = (): void => {
    if (!import.meta.client) return
    detachFallbackListeners()
    isUnlocked.value = true
    const pref = loadPreference()
    volume.value = pref.volume

    const sound = ensureHowl()
    if (!sound) return

    if (pref.muted || userExplicitlyPaused) {
      isPlaying.value = false
      return
    }

    if (!sound.playing()) {
      sound.volume(0)
      sound.play()
      sound.fade(0, volume.value, 1400)
    }
  }

  const play = (): void => {
    const sound = ensureHowl()
    if (!sound) return
    userExplicitlyPaused = false
    isUnlocked.value = true
    detachFallbackListeners()
    if (!sound.playing()) {
      sound.volume(0)
      sound.play()
      sound.fade(0, volume.value, 700)
    }
    savePreference({ muted: false, volume: volume.value })
  }

  const pause = (): void => {
    userExplicitlyPaused = true
    detachFallbackListeners()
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
    tryAutoStart,
    startAfterInteraction,
    play,
    pause,
    togglePlay,
    setVolume,
  }
}
