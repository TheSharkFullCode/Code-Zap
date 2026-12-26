// El cielo del mapa: estrellas que parpadean.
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

export function CieloVivo() {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const lienzo = lienzoRef.current
    const ctx = lienzo?.getContext('2d')
    if (!lienzo || !ctx) return
    const estrellas = Array.from({ length: ESTRELLAS }, nuevaEstrella)
    let turno = 0
    const pintar = (ahora: number) => {
      const { clientWidth: ancho, clientHeight: alto } = lienzo
      if (lienzo.width !== ancho || lienzo.height !== alto) Object.assign(lienzo, { width: ancho, height: alto })
      ctx.clearRect(0, 0, ancho, alto)
      pintarEstrellas(ctx, estrellas, ahora / 1000, ancho, alto)
      turno = requestAnimationFrame(pintar)
    }
    turno = requestAnimationFrame(pintar)
    return () => cancelAnimationFrame(turno)
  }, [])
  return <canvas ref={lienzoRef} className="cielo-vivo" aria-hidden="true" />
}
