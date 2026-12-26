// Nieve de la portada: copos lentos que se desvanecen, ventiscas rápidas y, al rato, deja de nevar y vuelve a empezar.
import { useEffect, useRef } from 'react'
import { cantidadNieve, duracion, fuerzaVentisca, nuevoCiclo } from './ventisca'

const COPOS = 190
/** Píxeles por segundo de los copos de delante. Los del fondo van más despacio. */
const CALMA = { cae: 34, sopla: 12 } as const
const VENTISCA = { cae: 185, sopla: 400 } as const
/** Segundos que vive un copo antes de deshacerse. */
const VIDA = { minima: 7, extra: 9 } as const
/** Parte de la vida en la que aparece y en la que se desvanece. */
const APARECE = 0.12
const DESAPARECE = 0.4
const MARGEN = 60
/** Un parón (otra pestaña) no hace saltar los copos. */
const PASO_MAXIMO = 0.05
const TAU = Math.PI * 2

/** lejos: de 0 (al fondo, pequeño y lento) a 1 (delante). edad: de 0 (nace) a 1 (se deshace). */
interface Copo { x: number; y: number; lejos: number; fase: number; edad: number; vida: number }

const nuevoCopo = (edad = 0): Copo => ({
  x: Math.random() * innerWidth, y: Math.random() * innerHeight * 0.85 - MARGEN,
  lejos: Math.random() ** 1.6, fase: Math.random() * TAU, edad, vida: VIDA.minima + Math.random() * VIDA.extra,
})

const entre = (calma: number, ventisca: number, fuerza: number) => calma + (ventisca - calma) * fuerza

export function Nieve() {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const lienzo = lienzoRef.current
    const ctx = lienzo?.getContext('2d')
    if (!lienzo || !ctx) return
    const copos = Array.from({ length: COPOS }, () => nuevoCopo(Math.random()))
    const medir = () => { lienzo.width = innerWidth; lienzo.height = innerHeight }
    let antes = performance.now()
    let ciclo = nuevoCiclo()
    /** Segundos desde que se abrió la portada y desde que empezó esta vuelta. */
    let t = 0
    let enCiclo = 0
    let turno = 0
    const pintar = (ahora: number) => {
      const dt = Math.min(PASO_MAXIMO, (ahora - antes) / 1000)
      antes = ahora
      t += dt
      enCiclo += dt
      if (enCiclo >= duracion(ciclo)) {
        ciclo = nuevoCiclo()
        enCiclo = 0
      }
      const fuerza = fuerzaVentisca(enCiclo, ciclo)
      const nievan = cantidadNieve(enCiclo, ciclo) * COPOS
      const { width: ancho, height: alto } = lienzo
      ctx.clearRect(0, 0, ancho, alto)
      ctx.strokeStyle = '#f2f8ff'
      ctx.lineCap = 'round'
      copos.forEach((copo, i) => {
        const cerca = 0.4 + copo.lejos * 0.8
        // En calma se mecen de lado a lado; con viento, van casi rectos.
        const vx = entre(CALMA.sopla, VENTISCA.sopla, fuerza) * cerca + Math.sin(t * 0.8 + copo.fase) * 16
        const vy = entre(CALMA.cae, VENTISCA.cae, fuerza) * cerca + Math.cos(t * 0.6 + copo.fase) * 5
        copo.x += vx * dt
        copo.y += vy * dt
        copo.edad += dt / copo.vida
        if (copo.edad >= 1 || copo.y > alto + MARGEN) {
          // Si está dejando de nevar, el copo deshecho espera hasta que vuelva a tocarle.
          copo.edad = 1
          if (i < nievan) copos[i] = nuevoCopo()
          return
        }
        if (copo.x > ancho + MARGEN) copo.x = -MARGEN
        const seVe = Math.max(0, Math.min(1, copo.edad / APARECE, (1 - copo.edad) / DESAPARECE))
        ctx.globalAlpha = seVe * (0.35 + copo.lejos * 0.55)
        ctx.lineWidth = 1.8 + copo.lejos * 3.6
        // Copo redondo en calma; con la ventisca deja una estela corta.
        const estela = fuerza * 0.03
        ctx.beginPath()
        ctx.moveTo(copo.x - vx * estela, copo.y - vy * estela)
        ctx.lineTo(copo.x, copo.y + 0.01)
        ctx.stroke()
      })
      turno = requestAnimationFrame(pintar)
    }
    medir()
    addEventListener('resize', medir)
    turno = requestAnimationFrame(pintar)
    return () => { cancelAnimationFrame(turno); removeEventListener('resize', medir) }
  }, [])
  return <canvas ref={lienzoRef} className="nieve" aria-hidden="true" />
}
