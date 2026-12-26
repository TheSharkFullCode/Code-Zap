// Botones de música y efectos, iguales en todas las pantallas.
import type { MouseEvent } from 'react'
import { silenciarEfectos } from '../services/audio/efectos'
import { silenciarMusica } from '../services/audio/musica'
import { cambiarOpcion, useProgreso } from '../store/progreso'

export function Opciones({ conTeclado = false }: { conTeclado?: boolean }) {
  const { musica, efectos, teclado, destellos } = useProgreso()
  const alternarMusica = () => { cambiarOpcion({ musica: !musica }); silenciarMusica(musica) }
  const alternarEfectos = () => { cambiarOpcion({ efectos: !efectos }); silenciarEfectos(efectos) }
  // Sin foco tras el clic: así el espacio dispara y no vuelve a pulsar el botón.
  const soltarFoco = (e: MouseEvent<HTMLDivElement>) => { if (e.target instanceof HTMLElement) e.target.closest('button')?.blur() }
  return (
    <div className="opciones" onClick={soltarFoco}>
      <button className="boton boton-icono" aria-pressed={musica} title="Música" aria-label="Música" onClick={alternarMusica}>🎵</button>
      <button className="boton boton-icono" aria-pressed={efectos} title="Efectos" aria-label="Efectos de sonido" onClick={alternarEfectos}>🔊</button>
      <button className="boton boton-icono" aria-pressed={destellos} title="Destellos y temblor (desde la próxima batalla)" aria-label="Destellos y temblor"
        onClick={() => cambiarOpcion({ destellos: !destellos })}>✨</button>
      {conTeclado ? (
        <button className="boton boton-icono" aria-pressed={teclado} title="Guía de dedos" aria-label="Guía de dedos"
          onClick={() => cambiarOpcion({ teclado: !teclado })}>⌨️</button>
      ) : null}
    </div>
  )
}
