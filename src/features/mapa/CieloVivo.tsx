// El cielo del mapa: estrellas que parpadean y, de vez en cuando, una fugaz.
import { useEffect, useRef } from 'react'
import './CieloVivo.css'

const ESTRELLAS = 90
const TAU = Math.PI * 2

/** Posición de 0 a 1. ritmo: lo deprisa que parpadea. */
interface Estrella { x: number; y: number; radio: number; ritmo: number; fase: number }

const nuevaEstrella = (): Estrella => ({ x: Math.random(), y: Math.random(), radio: 0.6 + Math.random() ** 3 * 1.8, ritmo: 0.6 + Math.random() * 2, fase: Math.random() * TAU })

function pintarEstrellas(ctx: CanvasRenderingContext2D, estrellas: readonly Estrella[], t: number, ancho: number, alto: number): void {
  ctx.fillStyle = '#dfeaff'
  for (const { x, y, radio, ritmo, fase } of estrellas) {
    ctx.globalAlpha = 0.15 + 0.75 * (0.5 + 0.5 * Math.sin(t * ritmo + fase)) ** 2
    ctx.beginPath()
    ctx.arc(x * ancho, y * alto, radio, 0, TAU)
    ctx.fill()
  }
}

/** Segundos entre fugaces y lo que dura cada una. */
const FUGAZ = { minimo: 3, extra: 6, dura: 1.1, largo: 170 } as const
interface Fugaz { x: number; y: number; angulo: number; sale: number }

const nuevaFugaz = (ahora: number): Fugaz => ({ x: 0.1 + Math.random() * 0.7, y: Math.random() * 0.4, angulo: 0.25 + Math.random() * 0.5, sale: ahora + FUGAZ.minimo + Math.random() * FUGAZ.extra })

function pintarFugaz(ctx: CanvasRenderingContext2D, { x, y, angulo, sale }: Fugaz, t: number, ancho: number, alto: number): void {
  const parte = (t - sale) / FUGAZ.dura
  if (parte < 0) return
  const [dx, dy] = [Math.cos(angulo), Math.sin(angulo)]
  const [px, py] = [x * ancho + dx * parte * ancho * 0.35, y * alto + dy * parte * ancho * 0.35]
  const cola = ctx.createLinearGradient(px, py, px - dx * FUGAZ.largo, py - dy * FUGAZ.largo)
  cola.addColorStop(0, '#ffffff')
  cola.addColorStop(1, 'rgb(150 200 255 / 0%)')
  ctx.globalAlpha = Math.max(0, Math.sin(parte * Math.PI))
  ctx.strokeStyle = cola
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(px, py)
  ctx.lineTo(px - dx * FUGAZ.largo, py - dy * FUGAZ.largo)
  ctx.stroke()
}

export function CieloVivo() {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const lienzo = lienzoRef.current
    const ctx = lienzo?.getContext('2d')
    if (!lienzo || !ctx) return
    const estrellas = Array.from({ length: ESTRELLAS }, nuevaEstrella)
    let fugaz = nuevaFugaz(performance.now() / 1000)
    let turno = 0
    const pintar = (ahora: number) => {
      const { clientWidth: ancho, clientHeight: alto } = lienzo
      if (lienzo.width !== ancho || lienzo.height !== alto) Object.assign(lienzo, { width: ancho, height: alto })
      ctx.clearRect(0, 0, ancho, alto)
      const t = ahora / 1000
      pintarEstrellas(ctx, estrellas, t, ancho, alto)
      if (t > fugaz.sale + FUGAZ.dura) fugaz = nuevaFugaz(t)
      pintarFugaz(ctx, fugaz, t, ancho, alto)
      turno = requestAnimationFrame(pintar)
    }
    turno = requestAnimationFrame(pintar)
    return () => cancelAnimationFrame(turno)
  }, [])
  return <canvas ref={lienzoRef} className="cielo-vivo" aria-hidden="true" />
}
