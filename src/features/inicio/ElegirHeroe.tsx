// Los tres pilotos para elegir.
import { useEffect, useRef } from 'react'
import { HEROES } from '../../data/heroes'
import { cambiarOpcion, useProgreso } from '../../store/progreso'
import type { IdHeroe } from '../../types/juego'
import { cargarImagen } from '../batalla/render/recursos'
import { recortarHoja } from '../batalla/render/recortar'

function Retrato({ id }: { id: IdHeroe }) {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let vivo = true
    void cargarImagen(HEROES[id].hoja).then((hoja) => {
      const dibujo = hoja ? recortarHoja(hoja)[HEROES[id].posturas.orgullo] : null
      const lienzo = lienzoRef.current
      if (!vivo || !lienzo || !dibujo) return
      lienzo.width = dibujo.width
      lienzo.height = dibujo.height
      lienzo.getContext('2d')?.drawImage(dibujo, 0, 0)
    })
    return () => { vivo = false }
  }, [id])
  return <canvas ref={lienzoRef} width={1} height={1} aria-hidden="true" />
}

export function ElegirHeroe() {
  const { heroe } = useProgreso()
  return (
    <fieldset className="inicio-grupo">
      <legend>Tu piloto</legend>
      {(Object.keys(HEROES) as IdHeroe[]).map((id) => (
        <button key={id} className="boton heroe" aria-pressed={heroe === id} onClick={() => cambiarOpcion({ heroe: id })}>
          <Retrato id={id} />{HEROES[id].nombre}
        </button>
      ))}
    </fieldset>
  )
}
