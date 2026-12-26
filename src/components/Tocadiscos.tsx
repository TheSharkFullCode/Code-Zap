// La canción que suena, con un botón para cambiarla y un corazón para guardarla.
import type { MouseEvent } from 'react'
import { CANCIONES } from '../data/musica'
import { GENEROS } from '../data/musica/tipos'
import { siguienteCancion, useCancion } from '../store/disco'
import { alternarFavorita, useProgreso } from '../store/progreso'
import './Tocadiscos.css'

/** activo: false mientras carga la batalla y cuando ya ha terminado. */
export function Tocadiscos({ activo = true }: { activo?: boolean }) {
  const id = useCancion()
  const { favoritas } = useProgreso()
  if (!id) return null
  const { nombre, genero } = CANCIONES[id]
  const gusta = favoritas.includes(id)
  // Tras el clic el foco no se queda aquí: en la pausa va a «Seguir» y en el juego, a ningún botón.
  const soltarFoco = (e: MouseEvent<HTMLDivElement>) => {
    if (!(e.target instanceof HTMLElement)) return
    const seguir = e.target.closest('[role=dialog]')?.querySelector<HTMLElement>('.boton-principal')
    if (seguir) seguir.focus()
    else e.target.closest('button')?.blur()
  }
  return (
    <div className="tocadiscos" onClick={soltarFoco}>
      <span title={`Suena: ${nombre}`}>{GENEROS[genero].icono} {nombre}</span>
      <button className="boton boton-icono" aria-pressed={gusta} title="Me gusta" aria-label="Me gusta" onClick={() => alternarFavorita(id)}>{gusta ? '❤️' : '🤍'}</button>
      <button className="boton boton-icono" title="Cambiar de canción" aria-label="Cambiar de canción" disabled={!activo} onClick={siguienteCancion}>⏭️</button>
    </div>
  )
}
