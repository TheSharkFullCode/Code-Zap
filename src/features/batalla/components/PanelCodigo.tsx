// El programa que se va montando con los trozos destruidos.
import { useEffect, useRef } from 'react'
import type { EstadoPieza } from '../../../lib/motor/tipos'
import type { Pieza } from '../../../types/juego'
import './PanelCodigo.css'

interface Props { titulo: string; piezas: readonly Pieza[]; estados: readonly EstadoPieza[] }

export function PanelCodigo({ titulo, piezas, estados }: Props) {
  const lineas = Map.groupBy(piezas, (pieza) => pieza.linea)
  const lineaActual = piezas.find((pieza) => estados[pieza.id] !== 'hecha')?.linea ?? -1
  const actualRef = useRef<HTMLLIElement>(null)
  useEffect(() => { actualRef.current?.scrollIntoView({ block: 'nearest' }) }, [lineaActual])
  return (
    <aside className="codigo-panel">
      <h2>📄 {titulo}</h2>
      <ol>
        {[...lineas].map(([numero, trozos]) => (
          <li key={numero} ref={numero === lineaActual ? actualRef : null} className={numero === lineaActual ? 'linea-actual' : ''}>
            <code>
              {trozos.map((pieza) => (
                <span key={pieza.id}>
                  {pieza.antes}<span className={`trozo trozo-${estados[pieza.id]} t-${pieza.tipo}`}>{pieza.texto}</span>
                </span>
              ))}
            </code>
          </li>
        ))}
      </ol>
    </aside>
  )
}
