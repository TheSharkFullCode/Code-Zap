// El piloto de la portada: sale recortado de la misma hoja que se usa en la batalla.
import { useEffect, useRef } from 'react'
import { IMAGENES } from '../../data/imagenes'
import { cargarImagen } from '../batalla/render/recursos'
import { recortarHoja } from '../batalla/render/recortar'

export function Piloto() {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let vivo = true
    void cargarImagen(IMAGENES.piloto).then((hoja) => {
      const [lienzo, dibujo] = [lienzoRef.current, hoja ? recortarHoja(hoja).at(-1) : null]
      if (!vivo || !lienzo || !dibujo) return
      lienzo.width = dibujo.width
      lienzo.height = dibujo.height
      lienzo.getContext('2d')?.drawImage(dibujo, 0, 0)
    })
    return () => { vivo = false }
  }, [])
  return <canvas ref={lienzoRef} className="inicio-heroe" width={1} height={1} aria-hidden="true" />
}
