// La pantalla de juego: marcador, escena, código y teclado.
import { useRef } from 'react'
import { Tocadiscos } from '../../components/Tocadiscos'
import type { IdCancion } from '../../data/musica'
import type { Paisaje } from '../../data/paisajes'
import { useProgreso } from '../../store/progreso'
import type { ModoBatalla } from '../../lib/motor/tipos'
import type { Pieza, Resumen } from '../../types/juego'
import { Marcador } from './components/Marcador'
import { PanelCodigo } from './components/PanelCodigo'
import { Teclado } from './components/Teclado'
import { useBatalla } from './hooks/useBatalla'
import './Batalla.css'

interface Props {
  titulo: string
  piezas: readonly Pieza[]
  paisaje: Paisaje
  /** El planeta va cambiando durante la batalla. */
  viaja: boolean
  cancion: IdCancion
  modo: ModoBatalla
  lineas: readonly string[]
  alTerminar: (resumen: Resumen) => void
  alSalir: () => void
}

const FINALES = { victoria: '¡Ciudad a salvo!', derrota: 'La ciudad ha caído' } as const

export function BatallaPage({ titulo, piezas, paisaje, viaja, cancion, modo, lineas, alTerminar, alSalir }: Props) {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  const { vista, pausa, lista, cambiarPausa, guardarTeclas } = useBatalla(lienzoRef, { piezas, paisaje, viaja, cancion, modo, alTerminar })
  const { teclado } = useProgreso()
  const { fase } = vista
  return (
    <main className="batalla" data-letra={vista.letra ?? ''} data-fase={lista ? fase : 'cargando'}>
      <Marcador vista={vista} lista={lista} total={modo === 'supervivencia' ? null : piezas.length} alPausar={() => cambiarPausa(true)} />
      <div className="batalla-escena">
        <canvas ref={lienzoRef} aria-label="Cometas con código cayendo sobre la ciudad" />
        {fase === 'cuenta' ? (
          <div className="aviso-centro" key={vista.cuenta}>
            {modo === 'jefe' ? <span className="aviso-jefe">👹 ¡Viene el jefe!</span> : null}
            <strong>{lista ? vista.cuenta : '…'}</strong>
            <span>{modo === 'supervivencia' ? 'Aguanta todo lo que puedas' : 'Reúne las piezas y construye el código'}</span>
          </div>
        ) : null}
        {fase === 'victoria' || fase === 'derrota' ? <div className={`aviso-centro aviso-${fase}`}><strong>{FINALES[fase]}</strong></div> : null}
        {pausa ? (
          <div className="pausa">
            <div className="panel pausa-caja" role="dialog" aria-label="Pausa">
              <h2>Pausa</h2>
              <ul>
                <li><kbd>Retroceso</kbd> suelta el cometa y deja elegir otro</li>
                <li><kbd>Enter</kbd> suelta el superdisparo cuando está cargado: lo destruye todo, y a un asteroide gigante le completa una línea</li>
                <li><b>Cometa dorado</b>: repara un escudo</li>
                <li><kbd>Esc</kbd> pausa y continúa</li>
              </ul>
              <Tocadiscos />
              <button className="boton boton-principal" autoFocus onClick={() => cambiarPausa(false)}>Seguir</button>
              <button className="boton" onClick={() => { guardarTeclas(); alSalir() }}>Salir</button>
            </div>
          </div>
        ) : null}
      </div>
      <footer className="consola">
        <PanelCodigo titulo={titulo} lineas={lineas} piezas={piezas} estados={vista.estados} />
        {teclado ? <Teclado letra={fase === 'jugando' ? vista.letra : null} /> : null}
      </footer>
    </main>
  )
}
