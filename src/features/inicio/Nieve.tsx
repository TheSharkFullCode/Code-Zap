// Ventisca de la portada: copos finos que caen de lado y rachas de viento que los empujan.
import { useEffect, useRef } from 'react'

const COPOS = 190
/** Caída y viento en píxeles por segundo; racha: cuánto llega a soplar de más. */
const VIENTO = { caida: 150, sopla: 190, racha: 330 } as const
const MARGEN = 60
/** Un parón (otra pestaña) no hace saltar los copos. */
const PASO_MAXIMO = 0.05

/** lejos: de 0 (al fondo, pequeño y lento) a 1 (delante). */
interface Copo { x: number; y: number; lejos: number; fase: number }

const nuevoCopo = (): Copo => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, lejos: Math.random() ** 1.8, fase: Math.random() * 7 })

/** Racha entre 0 y 1: dos ondas lentas que casi nunca coinciden, para que no parezca un ciclo. */
const racha = (t: number) => Math.max(0, Math.sin(t * 0.45) * 0.6 + Math.sin(t * 0.17 + 1.3) * 0.5) ** 1.5

export function Nieve() {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const lienzo = lienzoRef.current
    const ctx = lienzo?.getContext('2d')
    if (!lienzo || !ctx) return
    const copos = Array.from({ length: COPOS }, nuevoCopo)
    const medir = () => { lienzo.width = innerWidth; lienzo.height = innerHeight }
    let antes = performance.now()
    let turno = 0
    const pintar = (ahora: number) => {
      const dt = Math.min(PASO_MAXIMO, (ahora - antes) / 1000)
      antes = ahora
      const t = ahora / 1000
      const { width: ancho, height: alto } = lienzo
      const sopla = VIENTO.sopla + racha(t) * VIENTO.racha
      ctx.clearRect(0, 0, ancho, alto)
      ctx.strokeStyle = '#f2f8ff'
      ctx.lineCap = 'round'
      for (const copo of copos) {
        const fuerza = 0.35 + copo.lejos * 0.9
        const vx = sopla * fuerza + Math.sin(t * 2 + copo.fase) * 26
        const vy = VIENTO.caida * fuerza + Math.cos(t * 1.6 + copo.fase) * 18
        copo.x += vx * dt
        copo.y += vy * dt
        if (copo.x > ancho + MARGEN) copo.x = -MARGEN
        if (copo.y > alto + MARGEN) { copo.y = -MARGEN; copo.x = Math.random() * (ancho + MARGEN) - MARGEN }
        ctx.globalAlpha = 0.25 + copo.lejos * 0.55
        ctx.lineWidth = 1.2 + copo.lejos * 3
        // La estela crece con el viento: copo redondo en calma, raya en plena racha.
        const estela = 0.012 + racha(t) * 0.028
        ctx.beginPath()
        ctx.moveTo(copo.x - vx * estela, copo.y - vy * estela)
        ctx.lineTo(copo.x, copo.y)
        ctx.stroke()
      }
      turno = requestAnimationFrame(pintar)
    }
    medir()
    addEventListener('resize', medir)
    turno = requestAnimationFrame(pintar)
    return () => { cancelAnimationFrame(turno); removeEventListener('resize', medir) }
  }, [])
  return <canvas ref={lienzoRef} className="nieve" aria-hidden="true" />
}
