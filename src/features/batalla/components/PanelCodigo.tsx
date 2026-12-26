// El programa que se va montando con los trozos destruidos.
import { useEffect, useRef } from 'react'
import { Codigo } from '../../../components/Codigo'
import type { EstadoPieza } from '../../../lib/motor/tipos'
import type { Pieza } from '../../../types/juego'
import './PanelCodigo.css'

interface Props {
  titulo: string
  /** El programa entero. Vacío cuando son trozos sueltos: entonces solo se enseñan los que ya han salido. */
  lineas: readonly string[]
  piezas: readonly Pieza[]
  estados: readonly EstadoPieza[]
}

function Trozos({ trozos, estados }: { trozos: readonly Pieza[]; estados: readonly EstadoPieza[] }) {
  return (
    <code>
      {trozos.map((pieza) => (
        <span key={pieza.id}>
          <span className="solo">{pieza.antes}</span>
          <span className={`trozo trozo-${estados[pieza.id]} t-${pieza.tipo}`}>{pieza.texto}</span>
          {pieza.despues ? <span className="solo">{pieza.despues}</span> : null}
        </span>
      ))}
    </code>
  )
}

export function PanelCodigo({ titulo, lineas, piezas: todas, estados }: Props) {
  const piezas = todas.filter((pieza) => !pieza.facil)
  const suelto = lineas.length === 0
  const porLinea = Map.groupBy(suelto ? piezas.filter((pieza) => estados[pieza.id] !== 'espera') : piezas, (pieza) => pieza.linea)
  const numeros = suelto ? [...porLinea.keys()] : lineas.map((_, i) => i)
  // Con trozos sueltos, la última que ha salido: las perdidas vuelven más tarde y dejarían el panel clavado arriba.
  const actual = (suelto ? piezas.findLast((pieza) => estados[pieza.id] !== 'espera') : piezas.find((pieza) => estados[pieza.id] !== 'hecha'))?.linea ?? Infinity
  const actualRef = useRef<HTMLLIElement>(null)
  useEffect(() => { actualRef.current?.scrollIntoView({ block: 'nearest' }) }, [actual])
  return (
    <aside className="codigo-panel">
      <h2>📄 {titulo}</h2>
      <ol>
        {numeros.map((numero) => {
          const trozos = porLinea.get(numero)
          return (
            <li key={numero} ref={numero === actual ? actualRef : null} className={numero === actual ? 'linea-actual' : ''}>
              {trozos ? <Trozos trozos={trozos} estados={estados} /> : <span className={numero < actual ? '' : 'solo'}><Codigo texto={lineas[numero]} /></span>}
            </li>
          )
        })}
      </ol>
    </aside>
  )
}
