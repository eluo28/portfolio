import React, { useEffect, useRef, useState } from "react"
import "../styles/chase.css"
import ChaseLettering from "../components/chase-lettering"
import Head from "../components/head"

const audioKey = "chase.audio.v1"

const icons = {
  Replay: "M4 10A8.5 8.5 0 1 1 5 17M4 4V10H10",
  Play: "M6 4L20 12 6 20Z",
  Pause: "M8 5V19M16 5V19",
  Mute: "M3 9H7L12 5V19L7 15H3Z M16 9Q19 12 16 15 M19 6Q25 12 19 18",
  Unmute: "M3 9H7L12 5V19L7 15H3Z M16 10L21 15M21 10L16 15",
  Expand: "M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14",
  Shrink: "M4 10H10V4M14 4V10H20M20 14H14V20M10 20V14H4",
}

function Control({ label, action }) {
  return (
    <button aria-label={label} onClick={action}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={icons[label]}
          fill={label === "Play" ? "currentColor" : "none"}
        />
      </svg>
    </button>
  )
}

function clock(seconds) {
  return "0:" + String(Math.floor(seconds)).padStart(2, "0")
}

export default function IndexPage() {
  const film = useRef(null)
  const attempt = useRef(0)
  const chip = useRef(null)
  const restoringFocus = useRef(false)
  const active = useRef(false)
  const hasPlayed = useRef(false)
  const wantsPlayback = useRef(false)
  const waitTimer = useRef()
  const [waiting, setWaiting] = useState(false)
  const [watching, setWatching] = useState(false)
  const [failed, setFailed] = useState(false)

  const stage = useRef(null)
  const glow = useRef(null)
  const timer = useRef()
  const controlsHidden = useRef(false)
  const revealOnly = useRef(false)
  const clickTimer = useRef(null)
  const mouseClick = useRef(false)
  const [ended, setEnded] = useState(false)
  const [paused, setPaused] = useState(true)
  const volumeTimer = useRef()
  const [showVolume, setShowVolume] = useState(false)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [idle, setIdle] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(45)

  useEffect(() => {
    const video = film.current
    try {
      const saved = JSON.parse(localStorage.getItem(audioKey))
      if (
        Number.isFinite(saved?.volume) &&
        saved.volume >= 0 &&
        saved.volume <= 1 &&
        typeof saved.muted === "boolean"
      ) {
        video.muted = saved.muted
        video.volume = saved.volume
        setMuted(video.muted)
        setVolume(video.volume)
      }
    } catch {
      // Playback still works when site storage is disabled.
    }
  }, [])

  function audioChanged(event) {
    const { volume, muted } = event.currentTarget
    setMuted(muted)
    setVolume(volume)
    try {
      localStorage.setItem(audioKey, JSON.stringify({ volume, muted }))
    } catch {
      // Keep this session's volume if the browser blocks writes.
    }
  }

  useEffect(() => {
    const sync = () => setExpanded(document.fullscreenElement === stage.current)
    document.addEventListener("fullscreenchange", sync)
    return () => {
      clearTimeout(clickTimer.current)
      clearTimeout(volumeTimer.current)
      clearTimeout(waitTimer.current)
      clearTimeout(timer.current)
      document.removeEventListener("fullscreenchange", sync)
    }
  }, [])

  // Give the poster first priority, then warm the opening on the first title
  // screen. Closing the player should still release its media buffer.
  useEffect(() => {
    if (watching || failed || hasPlayed.current) return
    function warmOpening() {
      if (document.hidden) return
      document.removeEventListener("visibilitychange", warmOpening)
      prepare()
    }
    const intro = setTimeout(() => {
      if (document.hidden)
        document.addEventListener("visibilitychange", warmOpening)
      else warmOpening()
    }, 200)
    return () => {
      clearTimeout(intro)
      document.removeEventListener("visibilitychange", warmOpening)
    }
  }, [watching, failed])

  function reveal() {
    if (controlsHidden.current) {
      controlsHidden.current = false
      setTime(film.current.currentTime)
      setIdle(false)
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      controlsHidden.current = true
      setIdle(true)
    }, 1900)
  }

  function update() {
    const video = film.current
    // A focused keyboard control stays visible even when the pointer is idle.
    if (
      !controlsHidden.current ||
      video.paused ||
      video.ended ||
      stage.current.querySelector(
        ".transport :focus-visible, .sound:hover, .level:active"
      )
    ) {
      setTime(video.currentTime)
    }
    if (
      !document.hidden &&
      video.readyState >= 2 &&
      glow.current?.offsetWidth
    ) {
      const canvas = glow.current
      canvas
        .getContext("2d")
        .drawImage(video, 0, 0, canvas.width, canvas.height)
    }
  }

  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (stage.current.requestFullscreen)
      stage.current.requestFullscreen().catch(() => {})
    else film.current.webkitEnterFullscreen?.()
  }

  function cancelClick() {
    clearTimeout(clickTimer.current)
    clickTimer.current = null
  }

  function screenClick(event) {
    if (!event.detail || !mouseClick.current) {
      if (event.detail && revealOnly.current) reveal()
      else toggle()
      revealOnly.current = false
      return
    }
    // Defer only mouse clicks on the picture. Buttons, touch and keys stay immediate.
    if (clickTimer.current !== null) {
      cancelClick()
      fullscreen()
      return
    }
    clickTimer.current = setTimeout(() => {
      clickTimer.current = null
      toggle()
    }, 230)
  }

  function toggle() {
    cancelClick()
    if (film.current.paused) play()
    else {
      wantsPlayback.current = false
      film.current.pause()
    }
  }

  function toggleMute() {
    const video = film.current
    if (video.volume === 0) {
      video.volume = 0.5
      video.muted = false
    } else video.muted = !video.muted
  }

  function keys(event) {
    if (event.key === "Tab") stage.current.classList.remove("volume-key")
    if (!watching || event.altKey || event.metaKey || event.ctrlKey) return
    reveal()
    const video = film.current
    switch (event.key) {
      case "Escape":
        reset()
        break
      case " ":
        if (event.target.tagName === "BUTTON") return
        toggle()
        break
      case "k":
        toggle()
        break
      case "m":
        toggleMute()
        break
      case "f":
        fullscreen()
        break
      case "ArrowUp":
      case "ArrowDown": {
        stage.current.classList.add("volume-key")
        const current = video.muted ? 0 : Math.round(video.volume * 100)
        const next = current + (event.key === "ArrowUp" ? 5 : -5)
        if (!video.muted || next > 0) {
          video.volume = Math.max(0, Math.min(100, next)) / 100
          video.muted = false
        }
        setShowVolume(true)
        clearTimeout(volumeTimer.current)
        volumeTimer.current = setTimeout(() => setShowVolume(false), 1100)
        break
      }
      case "j":
      case "l":
        video.currentTime = Math.max(
          0,
          Math.min(duration, video.currentTime + (event.key === "l" ? 10 : -10))
        )
        break
      case "ArrowLeft":
      case "ArrowRight":
        if (event.target.tagName === "INPUT") return
        video.currentTime += event.key === "ArrowRight" ? 5 : -5
        break
      default:
        return
    }
    event.preventDefault()
  }

  function sourceForScreen() {
    const pixels =
      Math.min(window.innerWidth, (window.innerHeight * 1888) / 1072) *
      window.devicePixelRatio
    return pixels <= 1268 || navigator.connection?.saveData
      ? "/chase/film-720.mp4"
      : "/chase/film.mp4"
  }

  function prepare() {
    const video = film.current
    const connection = navigator.connection
    if (
      active.current ||
      restoringFocus.current ||
      video.hasAttribute("src") ||
      document.hidden ||
      connection?.saveData ||
      /2g|3g/.test(connection?.effectiveType)
    )
      return
    // Let the same media element reuse its buffered bytes on click.
    video.preload = "metadata"
    video.src = sourceForScreen()
  }

  function release() {
    const video = film.current
    video.preload = "none"
    video.removeAttribute("src")
    video.load()
  }

  function stopWaiting() {
    clearTimeout(waitTimer.current)
    setWaiting(false)
  }

  function beginWaiting() {
    if (!active.current) return
    clearTimeout(waitTimer.current)
    waitTimer.current = setTimeout(() => {
      if (active.current && film.current.readyState < 3) setWaiting(true)
    }, 350)
  }

  function reset() {
    cancelClick()
    attempt.current++
    clearTimeout(volumeTimer.current)
    setShowVolume(false)
    active.current = false
    wantsPlayback.current = false
    stopWaiting()
    film.current.pause()
    if (document.fullscreenElement === stage.current) document.exitFullscreen()
    release()
    setEnded(false)
    setTime(0)
    setWatching(false)
    requestAnimationFrame(() => {
      restoringFocus.current = true
      chip.current?.focus({ preventScroll: true })
      restoringFocus.current = false
    })
  }

  function play() {
    const video = film.current
    hasPlayed.current = true
    active.current = true
    wantsPlayback.current = true
    if (
      !watching &&
      (!video.hasAttribute("src") ||
        video.error ||
        video.getAttribute("src") !== sourceForScreen())
    ) {
      video.src = sourceForScreen()
    }
    if (video.ended) video.currentTime = 0
    setEnded(false)
    setFailed(false)
    setWatching(true)
    startPlayback()
    if (!watching) requestAnimationFrame(() => film.current?.focus())
  }

  // A failed media request can fire both an error event and a rejected play promise.
  function startPlayback() {
    beginWaiting()
    const id = ++attempt.current
    film.current.play().catch(error => {
      if (id === attempt.current && error.name !== "AbortError")
        playbackFailed()
    })
  }

  function playbackFailed() {
    const video = film.current
    if (!video?.hasAttribute("src")) return
    if (!active.current) {
      release()
      return
    }
    if (video.src.endsWith("/film-720.mp4")) {
      attempt.current++
      const position = video.currentTime
      video.src = "/chase/film.mp4"
      if (position) video.currentTime = position
      if (wantsPlayback.current) startPlayback()
      return
    }
    reset()
    setFailed(true)
  }

  return (
    <>
      <Head />
      <main
        ref={stage}
        className={watching ? "chase watching" : "chase"}
        aria-label="Chase by Edwin Luo"
        onKeyDown={keys}
        onPointerDown={() => stage.current.classList.remove("volume-key")}
      >
        {watching && (
          <canvas ref={glow} width="12" height="7" aria-hidden="true" />
        )}
        <div
          className={idle && (!paused || ended) ? "frame idle" : "frame"}
          onPointerMove={watching ? reveal : undefined}
          onFocus={reveal}
        >
          <video
            ref={film}
            onWaiting={beginWaiting}
            onPlaying={stopWaiting}
            onCanPlay={stopWaiting}
            onPlay={() => {
              setPaused(false)
              reveal()
            }}
            onPause={e => {
              stopWaiting()
              setPaused(true)
              setTime(e.target.currentTime)
            }}
            onVolumeChange={audioChanged}
            onLoadedMetadata={e => setDuration(e.target.duration)}
            onTimeUpdate={update}
            onLoadedData={update}
            aria-hidden={!watching}
            tabIndex={watching ? 0 : undefined}
            playsInline
            preload="none"
            poster="/chase/opening.webp"
            aria-label="Four friends chase a runaway poker chip to San Francisco Bay"
            onEnded={() => {
              stopWaiting()
              controlsHidden.current = true
              setTime(film.current.currentTime)
              cancelClick()
              wantsPlayback.current = false
              setEnded(true)
              setPaused(true)
              setIdle(true)
            }}
            onSeeked={e => {
              if (!e.target.ended) setEnded(false)
            }}
            onError={e => {
              if (e.currentTarget.error) playbackFailed()
            }}
          />
          {watching && (
            <>
              {waiting && (
                <span role="status" className="film-wait">
                  Loading…
                </span>
              )}
              <button
                className="screen"
                tabIndex={-1}
                aria-label={
                  ended ? "Replay film" : paused ? "Resume film" : "Pause film"
                }
                onPointerDown={e => {
                  mouseClick.current = e.pointerType === "mouse"
                  // Focus can reveal the controls before the click arrives.
                  revealOnly.current =
                    e.pointerType === "touch" && idle && (!paused || ended)
                }}
                onClick={screenClick}
              />
              <button
                className="close-film"
                aria-label="Back to home"
                onClick={reset}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 5L19 19M19 5L5 19" />
                </svg>
              </button>
              <div className="transport" role="group" aria-label="Playback">
                <Control
                  label={ended ? "Replay" : paused ? "Play" : "Pause"}
                  action={toggle}
                />
                <span>{clock(time)}</span>
                <input
                  type="range"
                  min="0"
                  max={duration}
                  step="0.1"
                  value={time}
                  aria-label="Seek"
                  aria-valuetext={clock(time)}
                  style={{ "--progress": (100 * time) / duration + "%" }}
                  onChange={e => {
                    film.current.currentTime = Number(e.target.value)
                    update()
                    reveal()
                  }}
                />
                <span>{clock(duration)}</span>
                <div className={showVolume ? "sound adjusting" : "sound"}>
                  <Control
                    label={muted || !volume ? "Unmute" : "Mute"}
                    action={toggleMute}
                  />
                  <div className="level">
                    <input
                      type="range"
                      aria-label="Volume"
                      aria-orientation="vertical"
                      min="0"
                      max="100"
                      value={muted ? 0 : Math.round(volume * 100)}
                      style={{ "--progress": (muted ? 0 : volume * 100) + "%" }}
                      onChange={event => {
                        film.current.volume = Number(event.target.value) / 100
                        film.current.muted = false
                        reveal()
                      }}
                    />
                  </div>
                </div>
                <Control
                  label={expanded ? "Shrink" : "Expand"}
                  action={fullscreen}
                />
              </div>
            </>
          )}
          {!watching && (
            <div className="title-card">
              <ChaseLettering />
              <button
                className="chip"
                ref={chip}
                onPointerEnter={prepare}
                onPointerDown={prepare}
                onFocus={prepare}
                onClick={play}
                aria-label="Play Chase, 45 seconds"
              >
                <img src="/chase/play.svg" alt="" />
                <svg
                  className="chip-arrow"
                  viewBox="0 0 138 108"
                  aria-hidden="true"
                >
                  <defs>
                    <mask
                      id="ink"
                      fill="none"
                      stroke="white"
                      strokeWidth="18"
                      strokeLinejoin="round"
                    >
                      <path pathLength="1" d="M136 0C115 57 48 51 4 107" />
                      <path pathLength="1" d="M16 65Q10 83 8 101L47 93" />
                    </mask>
                  </defs>
                  <image
                    href="/chase/arrow.svg"
                    width="138"
                    height="108"
                    mask="url(#ink)"
                  />
                </svg>
              </button>
            </div>
          )}
        </div>
        {failed && (
          <p className="film-error" role="alert">
            Playback failed. <button onClick={play}>Retry</button> or{" "}
            <a href="/chase/film.mp4">Open video directly</a>
          </p>
        )}
      </main>
    </>
  )
}
