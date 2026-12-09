import { Howl } from 'howler'

const MUSIC_PREF_KEY = 'nurdan_damla_music_pref_v2'
// Cache-bust query so browsers immediately pick up the new romantic piano track
const DEFAULT_AUDIO_SRC = '/audio/library-ambient.wav?v=2'

interface MusicPreference {
  muted: boolean
  volume: number
}

let howlInstance: Howl | null = null
let userExplicitlyPaused = false
let unlockListenersAttached = false

function loadPreference(): MusicPreference {
  if (!import.meta.client) {
    return { muted: false, volume: 0.48 }
  }
  try {
    const raw = window.sessionStorage.getItem(MUSIC_PREF_KEY)
    if (!raw) return { muted: false, volume: 0.48 }
    const parsed = JSON.parse(raw) as Partial<MusicPreference>
    return {
      muted: Boolean(parsed.muted),
      volume:
        typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1
          ? parsed.volume
          : 0.48,
    }
  } catch {
    return { muted: false, volume: 0.48 }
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
  const volume = useState<number>('music:volume', () => 0.48)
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
        detachUnlockListeners()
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
            howlInstance?.fade(0, volume.value, 1200)
          }
        })
      },
    })

    return howlInstance
  }

  const unlockEvents = ['pointerdown', 'touchstart', 'click', 'keydown', 'scroll'] as const

  const handleFirstGesture = () => {
    if (userExplicitlyPaused) {
      detachUnlockListeners()
      return
    }
    startAfterInteraction()
  }

  const attachUnlockListeners = () => {
    if (!import.meta.client || unlockListenersAttached) return
    unlockListenersAttached = true
    for (const evt of unlockEvents) {
      window.addEventListener(evt, handleFirstGesture, { capture: true, passive: true })
    }
  }

  const detachUnlockListeners = () => {
    if (!import.meta.client || !unlockListenersAttached) return
    unlockListenersAttached = false
    for (const evt of unlockEvents) {
      window.removeEventListener(evt, handleFirstGesture, { capture: true })
    }
  }

  /**
   * Attempts immediate autoplay when entering the site.
   * On mobile browsers that enforce autoplay restrictions (iOS Safari, Android Chrome, Telegram),
   * attaches capture-phase listeners so the very first touch, tap, or scroll starts music seamlessly.
   */
  const tryAutoStart = (): void => {
    if (!import.meta.client) return
    const pref = loadPreference()
    volume.value = pref.volume
    if (pref.muted || userExplicitlyPaused) return

    const sound = ensureHowl()
    if (!sound) return

    attachUnlockListeners()

    if (!sound.playing()) {
      sound.volume(0)
      sound.play()
      sound.fade(0, volume.value, 1400)
    }
  }

  /**
   * Starts music synchronously inside a user gesture.
   */
  const startAfterInteraction = (): void => {
    if (!import.meta.client) return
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
      sound.fade(0, volume.value, 1100)
    }
  }

  const play = (): void => {
    const sound = ensureHowl()
    if (!sound) return
    userExplicitlyPaused = false
    isUnlocked.value = true
    detachUnlockListeners()
    if (!sound.playing()) {
      sound.volume(0)
      sound.play()
      sound.fade(0, volume.value, 700)
    }
    savePreference({ muted: false, volume: volume.value })
  }

  const pause = (): void => {
    userExplicitlyPaused = true
    detachUnlockListeners()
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
    savePreference({ muted: userExplicitlyPaused, volume: clamped })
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
