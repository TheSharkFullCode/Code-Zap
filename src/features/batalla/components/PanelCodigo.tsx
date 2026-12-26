// El programa que se va construyendo: por partes en los desafíos, o los trozos sueltos que van saliendo en los demás modos.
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
interface Renglon { numero: number; texto: string; estado: EstadoPieza }

/** Cada línea sigue el estado del asteroide gigante que la lleva. */
function lineasDelPrograma({ lineas, piezas, estados }: Omit<Props, 'titulo'>): Renglon[] {
  const gigantes = piezas.filter((pieza) => pieza.gigante)
  return lineas.map((texto, numero) => {
    const suyo = gigantes.find(({ gigante }) => gigante && numero >= gigante.lineas[0] && numero < gigante.lineas[1])
    return { numero, texto, estado: suyo ? estados[suyo.id] : 'espera' }
  })
}

const trozosSueltos = (piezas: readonly Pieza[], estados: readonly EstadoPieza[]): Renglon[] =>
  piezas.filter((pieza) => !pieza.gigante && estados[pieza.id] !== 'espera').map(({ id, texto }) => ({ numero: id, texto, estado: estados[id] }))

export function PanelCodigo({ titulo, lineas, piezas, estados }: Props) {
  const suelto = lineas.length === 0
  const deMemoria = piezas.some(({ gigante }) => gigante?.huecos)
  const renglones = suelto ? trozosSueltos(piezas, estados) : lineasDelPrograma({ lineas, piezas, estados })
  // Con trozos sueltos, el último que ha salido; en un programa, la primera línea sin construir.
  const actual = suelto ? renglones.at(-1)?.numero : renglones.find(({ estado }) => estado !== 'hecha')?.numero
  const actualRef = useRef<HTMLLIElement>(null)
  useEffect(() => { actualRef.current?.scrollIntoView({ block: 'center' }) }, [actual])
  return (
    <aside className="codigo-panel">
      <h2>📄 {titulo}</h2>
      <ol>
        {renglones.map(({ numero, texto, estado }) => (
          <li key={numero} ref={numero === actual ? actualRef : null} className={numero === actual ? 'linea-actual' : ''}>
            <span className={`trozo trozo-${estado}`}>{deMemoria && estado !== 'hecha' ? '🧠 · · ·' : <Codigo texto={texto} />}</span>
          </li>
        ))}
      </ol>
    </aside>
  )
}
