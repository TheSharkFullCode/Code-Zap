// Fondo de las pantallas de menú: tu imagen si existe y, si no, una galaxia dibujada.
import { useEffect, useRef, type ReactNode } from 'react'
import { crearFondo } from '../features/batalla/render/fondo'
import { cargarImagen } from '../features/batalla/render/recursos'
import type { Tema } from '../types/juego'
import './Cielo.css'

export function Cielo({ imagen, tema, children }: { imagen: string; tema: Tema; children: ReactNode }) {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let vivo = true
    void cargarImagen(imagen).then((foto) => {
      const lienzo = lienzoRef.current
      const ctx = lienzo?.getContext('2d')
      if (!vivo || !lienzo || !ctx) return
      lienzo.width = 1600
      lienzo.height = 900
      ctx.drawImage(crearFondo(tema, lienzo.width, lienzo.height, foto), 0, 0)
    })
    return () => { vivo = false }
  }, [imagen, tema])
  return (
    <div className="cielo">
      <canvas ref={lienzoRef} aria-hidden="true" />
      <div className="cielo-dentro">{children}</div>
    </div>
  )
}
