// La pantalla de juego: marcador, escena, código y teclado.
import { useRef } from 'react'
import { useProgreso } from '../../store/progreso'
import type { Pieza, Resumen, Tema } from '../../types/juego'
import { Marcador } from './components/Marcador'
import { PanelCodigo } from './components/PanelCodigo'
import { Teclado } from './components/Teclado'
import { useBatalla } from './hooks/useBatalla'
import './Batalla.css'

interface Props {
  titulo: string
  piezas: readonly Pieza[]
  tema: Tema
  jefe: boolean
  alTerminar: (resumen: Resumen) => void
  alSalir: () => void
}

const FINALES = { victoria: '¡Ciudad a salvo!', derrota: 'La ciudad ha caído' } as const

export function BatallaPage({ titulo, piezas, tema, jefe, alTerminar, alSalir }: Props) {
  const lienzoRef = useRef<HTMLCanvasElement>(null)
  const { vista, pausa, lista, cambiarPausa, guardarTeclas } = useBatalla(lienzoRef, { piezas, tema, jefe, alTerminar })
  const { teclado } = useProgreso()
  const { fase } = vista
  return (
    <main className="batalla" data-letra={vista.letra ?? ''} data-fase={lista ? fase : 'cargando'}>
      <Marcador vista={vista} total={piezas.length} alPausar={() => cambiarPausa(true)} />
      <div className="batalla-escena">
        <canvas ref={lienzoRef} aria-label="Cometas con código cayendo sobre la ciudad" />
        {fase === 'cuenta' ? (
          <div className="aviso-centro" key={vista.cuenta}>
            {jefe ? <span className="aviso-jefe">☄️ ¡Jefe a la vista!</span> : null}
            <strong>{lista ? vista.cuenta : '…'}</strong>
            <span>Escribe el código de cada cometa</span>
          </div>
        ) : null}
        {fase === 'victoria' || fase === 'derrota' ? <div className={`aviso-centro aviso-${fase}`}><strong>{FINALES[fase]}</strong></div> : null}
        {pausa ? (
          <div className="pausa">
            <div className="panel pausa-caja" role="dialog" aria-label="Pausa">
              <h2>Pausa</h2>
              <ul>
                <li><kbd>Retroceso</kbd> suelta el cometa y deja elegir otro</li>
                <li><kbd>Enter</kbd> lanza la onda de choque cuando está cargada</li>
                <li><kbd>Esc</kbd> pausa y continúa</li>
              </ul>
              <button className="boton boton-principal" autoFocus onClick={() => cambiarPausa(false)}>Seguir</button>
              <button className="boton" onClick={() => { guardarTeclas(); alSalir() }}>Salir</button>
            </div>
          </div>
        ) : null}
      </div>
      <PanelCodigo titulo={titulo} piezas={piezas} estados={vista.estados} />
      {teclado ? <Teclado letra={fase === 'jugando' ? vista.letra : null} /> : null}
    </main>
  )
}
