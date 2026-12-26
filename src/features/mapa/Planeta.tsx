// Un planeta del mapa: su dibujo, su aro y su nombre.
import type { CSSProperties, PointerEvent } from 'react'
import { PLANETAS } from '../../data/imagenes'
import { sonar } from '../../services/audio/efectos'
import type { Mundo } from '../../types/juego'
import { Particulas } from './Particulas'
import './Planeta.css'

/** Ancho del botón, en tanto por ciento del mapa: algo más que la esfera. */
const BOTON = 16

/** Grados que se inclina como mucho hacia el ratón. */
const GIRO = 24

/** Guarda dónde está el ratón sobre el planeta, de 0 a 1. Va directo al estilo: no hace falta volver a pintar React. */
function seguirRaton({ currentTarget, clientX, clientY }: PointerEvent<HTMLButtonElement>): void {
  const { left, top, width, height } = currentTarget.getBoundingClientRect()
  const [x, y] = [(clientX - left) / width, (clientY - top) / height]
  currentTarget.style.setProperty('--raton-x', `${x * 100}%`)
  currentTarget.style.setProperty('--raton-y', `${y * 100}%`)
  currentTarget.style.setProperty('--giro-x', `${(0.5 - y) * GIRO}deg`)
  currentTarget.style.setProperty('--giro-y', `${(x - 0.5) * GIRO}deg`)
}

interface Props { mundo: Mundo; numero: number; elegido: boolean; estrellas: number; vencido: boolean; alElegir: () => void }

export function Planeta({ mundo, numero, elegido, estrellas, vencido, alElegir }: Props) {
  const { imagen, x, y, ancho } = PLANETAS[mundo.tema]
  const sitio = { '--x': `${x}%`, '--y': `${y}%`, '--dibujo': `${(ancho / BOTON) * 100}%`, '--n': numero } as CSSProperties
  return (
    <button className="planeta" data-tema={mundo.tema} aria-pressed={elegido} onClick={alElegir} onPointerEnter={() => sonar('planeta')} onPointerMove={seguirRaton} style={sitio}>
      <span className="planeta-flota"><img className="planeta-cuerpo" src={imagen} alt="" /></span>
      <span className="planeta-luz" aria-hidden="true" />
      <span className="planeta-aro" aria-hidden="true" />
      {elegido ? <span className="planeta-onda" aria-hidden="true" /> : null}
      <Particulas />
      <span className="planeta-ficha" aria-hidden="true">{mundo.icono} {mundo.resumen}</span>
      <span className="planeta-nombre">{vencido ? '👑 ' : ''}{numero}. {mundo.nombre}<small>⭐ {estrellas}/{mundo.niveles.length * 3}</small></span>
    </button>
  )
}
