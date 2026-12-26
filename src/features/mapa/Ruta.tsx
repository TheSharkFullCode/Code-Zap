// El camino de puntos que une los planetas en orden. Se enciende al vencer al jefe de cada uno.
import { PLANETAS } from '../../data/imagenes'
import { MUNDOS } from '../../data/mundos'
import './Ruta.css'

/** El mapa es de 16:9: con esta altura, un tanto por ciento mide lo mismo a lo ancho que a lo alto. */
const ALTO = 56.25
/** Cuánto se curva cada tramo. */
const CURVA = 7

const PARADAS = MUNDOS.map(({ tema }) => ({ x: PLANETAS[tema].x, y: (PLANETAS[tema].y / 100) * ALTO }))
const TRAMOS = PARADAS.slice(1).map((hasta, i) => {
  const desde = PARADAS[i]
  return `M ${desde.x} ${desde.y} Q ${(desde.x + hasta.x) / 2} ${(desde.y + hasta.y) / 2 + CURVA} ${hasta.x} ${hasta.y}`
})

/** vencidos: qué mundos tienen ya a su jefe derrotado, en orden. */
export function Ruta({ vencidos }: { vencidos: readonly boolean[] }) {
  return (
    <svg className="ruta" viewBox={`0 0 100 ${ALTO}`} aria-hidden="true">
      {TRAMOS.map((tramo, i) => <path key={tramo} d={tramo} className={vencidos[i] ? 'ruta-abierta' : ''} />)}
    </svg>
  )
}
