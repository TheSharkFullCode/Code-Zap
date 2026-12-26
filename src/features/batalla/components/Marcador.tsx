// La barra de arriba: puntos, combo, velocidad, precisión y energía.
import type { ReactNode } from 'react'
import { Opciones } from '../../../components/Opciones'
import { Tocadiscos } from '../../../components/Tocadiscos'
import type { Vista } from '../hooks/vista'
import './Marcador.css'

function Dato({ nombre, children, fuerte = false }: { nombre: string; children: ReactNode; fuerte?: boolean }) {
  return <div className={`dato ${fuerte ? 'dato-fuerte' : ''}`}><span>{nombre}</span><b>{children}</b></div>
}

export function Marcador({ vista, total, lista, alPausar }: { lista: boolean; vista: Vista; total: number | null; alPausar: () => void }) {
  const cargada = vista.energia >= 100
  return (
    <header className="marcador">
      <button className="boton boton-icono" onClick={alPausar} title="Pausa (Esc)" aria-label="Pausa">⏸️</button>
      <Dato nombre="Puntos">{vista.puntos.toLocaleString('es')}</Dato>
      <Dato nombre="Combo" fuerte={vista.multiplicador > 1}>{vista.combo} <small>x{vista.multiplicador}</small></Dato>
      <Dato nombre="Palabras por minuto">{vista.ppm}</Dato>
      <Dato nombre="Precisión">{vista.precision}%</Dato>
      <Dato nombre={total === null ? 'Destruidos' : 'Cometas'}>{vista.hechas}{total === null ? '' : `/${total}`}</Dato>
      <div className={`energia ${cargada ? 'energia-lista' : ''}`}>
        <span>{cargada ? '⚡ ¡SUPERDISPARO! Pulsa Enter' : '⚡ Superdisparo'}</span>
        <div className="energia-barra"><i style={{ width: `${vista.energia}%` }} /></div>
      </div>
      <Tocadiscos activo={lista && (vista.fase === 'cuenta' || vista.fase === 'jugando')} />
      <Opciones conTeclado />
    </header>
  )
}
