import { useEffect, useState } from 'react'

function TextLooper({ items, intervalMs = 3000, showIcon = false }) {
  const [index, setIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [touchStartX, setTouchStartX] = useState(null)

  const total = items?.length ?? 0

  const rotateTo = (nextIndex) => {
    setIsVisible(false)

    window.setTimeout(() => {
      setIndex(nextIndex)
      setIsVisible(true)
    }, 260)
  }

  const goNext = () => {
    if (total < 2) {
      return
    }

    rotateTo((index + 1) % total)
  }

  const goPrev = () => {
    if (total < 2) {
      return
    }

    rotateTo((index - 1 + total) % total)
  }

  const onTouchStart = (event) => {
    setIsPaused(true)
    setTouchStartX(event.changedTouches[0]?.clientX ?? null)
  }

  const onTouchEnd = (event) => {
    const touchEndX = event.changedTouches[0]?.clientX ?? null

    if (touchStartX === null || touchEndX === null) {
      setTouchStartX(null)
      setIsPaused(false)
      return
    }

    const delta = touchEndX - touchStartX
    const threshold = 50

    if (delta >= threshold) {
      goPrev()
    } else if (delta <= -threshold) {
      goNext()
    }

    setTouchStartX(null)
    setIsPaused(false)
  }

  useEffect(() => {
    if (!items?.length || items.length < 2 || isPaused) {
      return undefined
    }

    const interval = window.setInterval(() => {
      setIsVisible(false)

      window.setTimeout(() => {
        setIndex((prev) => (prev + 1) % items.length)
        setIsVisible(true)
      }, 260)
    }, intervalMs)

    return () => window.clearInterval(interval)
  }, [items, intervalMs, isPaused])

  if (!items?.length) {
    return null
  }

  const active = items[index]

  return (
    <div
      className="text-looper"
      role="region"
      aria-label="Rotating highlights"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false)
        }
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className={`looper-slide ${isVisible ? 'show' : 'hide'}`}>
        {showIcon && active.icon ? (
          <span className="trust-icon looper-icon" aria-hidden="true">
            {active.icon}
          </span>
        ) : null}
        <h3>{active.title}</h3>
        <p>{active.text}</p>
      </div>

      <div className="looper-controls">
        <button type="button" className="looper-btn" onClick={goPrev} aria-label="Previous highlight">
          Prev
        </button>
        <div className="looper-meta" aria-hidden="true">
          {items.map((item, dotIndex) => (
            <span key={item.title} className={`looper-dot ${dotIndex === index ? 'active' : ''}`} />
          ))}
        </div>
        <button type="button" className="looper-btn" onClick={goNext} aria-label="Next highlight">
          Next
        </button>
      </div>
    </div>
  )
}

export default TextLooper