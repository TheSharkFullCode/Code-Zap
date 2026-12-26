// Un planeta del mapa: su dibujo, su aro y su nombre.
import type { CSSProperties } from 'react'
import { PLANETAS } from '../../data/imagenes'
import type { Mundo } from '../../types/juego'
import './Planeta.css'

/** Ancho del botón, en tanto por ciento del mapa: algo más que la esfera. */
const BOTON = 16

interface Props { mundo: Mundo; numero: number; elegido: boolean; estrellas: number; alElegir: () => void }

export function Planeta({ mundo, numero, elegido, estrellas, alElegir }: Props) {
  const { imagen, x, y, ancho } = PLANETAS[mundo.tema]
  const sitio = { '--x': `${x}%`, '--y': `${y}%`, '--dibujo': `${(ancho / BOTON) * 100}%`, '--n': numero } as CSSProperties
  return (
    <button className="planeta" data-tema={mundo.tema} aria-pressed={elegido} onClick={alElegir} style={sitio}>
      <span className="planeta-flota"><img className="planeta-cuerpo" src={imagen} alt="" /></span>
      <span className="planeta-aro" aria-hidden="true" />
      <span className="planeta-nombre">{numero}. {mundo.nombre}<small>⭐ {estrellas}/{mundo.niveles.length * 3}</small></span>
    </button>
  )
}
