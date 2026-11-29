'use client'

import type React from 'react'
import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

type Props = {
  names: string[]
  initial: number
  children: React.ReactNode
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)

/** One variant on screen at a time, behind the emil-prototype picker (PICKER.md). */
export function Stage({ names, initial, children }: Props) {
  const variants = Children.toArray(children)
  const [current, setCurrent] = useState(initial)
  const [run, setRun] = useState(0)
  const nav = useRef<HTMLElement>(null)
  const highlight = useRef<HTMLSpanElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])

  const select = useCallback(
    (index: number) => {
      if (index < 0 || index >= names.length) return
      setCurrent(index)
      setRun((n) => n + 1)
      const url = new URL(window.location.href)
      url.searchParams.set('v', String(index + 1))
      window.history.replaceState(null, '', url)
    },
    [names.length],
  )

  useLayoutEffect(() => {
    const place = () => {
      const item = items.current[current]
      if (!item || !highlight.current) return
      highlight.current.style.width = `${item.offsetWidth}px`
      highlight.current.style.transform = `translateX(${item.offsetLeft}px)`
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [current])

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => nav.current?.setAttribute('data-ready', '')),
    )
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return
      const number = Number.parseInt(event.key, 10)
      if (number >= 1 && number <= names.length) select(number - 1)
      else if (event.key === 'ArrowRight') select((current + 1) % names.length)
      else if (event.key === 'ArrowLeft') select((current - 1 + names.length) % names.length)
      else if (event.key === 'r' || event.key === 'R') setRun((n) => n + 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [current, names.length, select])

  return (
    <>
      <div className="contents" key={`${current}:${run}`}>
        {variants[current]}
      </div>
      <nav aria-label="Prototype variants" className="proto-picker" data-position="top" ref={nav}>
        <span aria-hidden="true" className="proto-picker-highlight" ref={highlight} />
        {names.map((name, index) => (
          <button
            aria-current={index === current ? 'true' : undefined}
            className="proto-picker-item"
            data-active={index === current ? '' : undefined}
            key={name}
            onClick={() => select(index)}
            ref={(element) => {
              items.current[index] = element
            }}
            type="button"
          >
            {name}
          </button>
        ))}
        <span aria-hidden="true" className="proto-picker-divider" />
        <button
          aria-label="Replay animation (R)"
          className="proto-picker-item proto-picker-replay"
          onClick={() => setRun((n) => n + 1)}
          type="button"
        >
          ↻
        </button>
      </nav>
    </>
  )
}
