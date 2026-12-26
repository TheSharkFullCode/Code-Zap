// Lo que suelta cada planeta al pasar el ratón. La forma y el movimiento de cada uno están en Particulas.css.
import type { CSSProperties } from 'react'
import './Particulas.css'

const CUANTAS = 16
const SIGNOS = '01{}();=<>[]'
/** Entre 0 y 1, muy repartido y siempre igual para el mismo número. */
const reparto = (n: number) => (n * 0.618034) % 1

const PARTICULAS = Array.from({ length: CUANTAS }, (_, i) => ({
  signo: SIGNOS[i % SIGNOS.length],
  estilo: { '--sale': `${reparto(i + 1) * 100}%`, '--tarda': `${1.6 + reparto(i * 3 + 1) * 1.6}s`, '--espera': `${reparto(i * 5 + 2) * -3}s`, '--lado': `${4 + reparto(i * 7 + 1) * 6}px`, '--desvio': `${(reparto(i * 11 + 3) - 0.5) * 70}px` } as CSSProperties,
}))

export function Particulas() {
  return (
    <span className="particulas" aria-hidden="true">
      {PARTICULAS.map(({ signo, estilo }, i) => <i key={i} data-signo={signo} style={estilo} />)}
    </span>
  )
}
