// Mapa: los 5 planetas. Al elegir uno salen sus misiones.
import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { BarraRango } from '../../components/BarraRango'
import { Estrellas } from '../../components/Estrellas'
import { Opciones } from '../../components/Opciones'
import { IMAGENES } from '../../data/imagenes'
import { MUNDOS } from '../../data/mundos'
import { estaAbierto, useProgreso } from '../../store/progreso'
import type { Mundo } from '../../types/juego'
import { CieloVivo } from './CieloVivo'
import { Planeta } from './Planeta'
import { Ruta } from './Ruta'
import './Mapa.css'

interface Props { inicial: string; alElegir: (id: string) => void; alVolver: () => void }

/** El fondo se mueve un poco al revés que el ratón: da profundidad. */
function moverFondo({ currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>): void {
  const { left, top, width, height } = currentTarget.getBoundingClientRect()
  currentTarget.style.setProperty('--fondo-x', `${(0.5 - (clientX - left) / width) * 3}%`)
  currentTarget.style.setProperty('--fondo-y', `${(0.5 - (clientY - top) / height) * 3}%`)
}

export function MapaPage({ inicial, alElegir, alVolver }: Props) {
  const { marcas, memoria, destellos } = useProgreso()
  const [elegido, setElegido] = useState<Mundo>(() => MUNDOS.find((mundo) => mundo.id === inicial) ?? MUNDOS[0])
  const ganadas = (mundo: Mundo) => mundo.niveles.reduce((suma, nivel) => suma + (marcas[nivel.id]?.estrellas ?? 0), 0)
  const vencido = (mundo: Mundo) => mundo.niveles.every((nivel) => !nivel.jefe || nivel.id in marcas)
  /** Con las flechas se pasa de un planeta a otro. */
  const pasear = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (paso === 0) return
    e.preventDefault()
    const siguiente = (MUNDOS.indexOf(elegido) + paso + MUNDOS.length) % MUNDOS.length
    setElegido(MUNDOS[siguiente])
    e.currentTarget.querySelectorAll<HTMLButtonElement>('.planeta')[siguiente]?.focus()
  }
  return (
    <main className="mapa" data-quieto={!destellos}>
      {destellos ? <CieloVivo /> : null}
      <div className="mapa-ambiente" data-tema={elegido.tema} key={`ambiente-${elegido.id}`} aria-hidden="true" />
      <div className="barra">
        <button className="boton" onClick={alVolver}>← Inicio</button>
        <h1>Elige planeta</h1>
        <BarraRango />
        <Opciones />
      </div>
      <div className="mapa-cielo" onPointerMove={moverFondo} onKeyDown={pasear}>
        <img className="mapa-fondo" src={IMAGENES.mapa} alt="" />
        <Ruta vencidos={MUNDOS.map(vencido)} />
        {MUNDOS.map((mundo, n) => (
          <Planeta key={mundo.id} mundo={mundo} numero={n + 1} elegido={elegido.id === mundo.id} estrellas={ganadas(mundo)} vencido={vencido(mundo)} alElegir={() => setElegido(mundo)} />
        ))}
      </div>
      <section className="panel mundo" data-tema={elegido.tema} key={elegido.id}>
        <h2>{elegido.icono} {elegido.nombre} <small>{elegido.resumen}</small></h2>
        <ol>
          {elegido.niveles.map((nivel, i) => {
            const abierto = estaAbierto(nivel.id, marcas)
            return (
              <li key={nivel.id} style={{ animationDelay: `${i * 60}ms` }}>
                <button className={`nivel ${nivel.jefe ? 'nivel-jefe' : ''}`} disabled={!abierto} onClick={() => alElegir(nivel.id)}>
                  <span>{nivel.jefe ? '👹 ' : ''}{nivel.titulo}{memoria.includes(nivel.id) ? ' 🧠' : ''}</span>
                  {abierto ? <Estrellas ganadas={marcas[nivel.id]?.estrellas ?? 0} /> : <span aria-label="Cerrado">🔒</span>}
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </main>
  )
}
