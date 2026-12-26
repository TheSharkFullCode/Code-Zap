// Portada: tu rango, el piloto, la velocidad y las tres formas de jugar.
import { BarraRango } from '../../components/BarraRango'
import { Cielo } from '../../components/Cielo'
import { Opciones } from '../../components/Opciones'
import { DIFICULTADES } from '../../data/ajustes'
import { IMAGENES } from '../../data/imagenes'
import { SUPERVIVENCIA } from '../../data/modos'
import { cambiarOpcion, ESTRELLAS_POSIBLES, totalEstrellas, useProgreso } from '../../store/progreso'
import type { Escritura, IdDificultad } from '../../types/juego'
import { ElegirHeroe } from './ElegirHeroe'
import { Nieve } from './Nieve'
import './Inicio.css'

interface Props { alJugar: () => void; alSobrevivir: () => void; alEntrenar: () => void; alElegirMusica: () => void }

const ESCRITURAS: readonly { id: Escritura; nombre: string; explica: string }[] = [
  { id: 'codigo', nombre: '{ } Código completo ⭐', explica: 'el juego de verdad' },
  { id: 'palabras', nombre: '🔤 minúsculas', explica: 'solo letras, lo más fácil' },
  { id: 'mayusculas', nombre: '🔠 Con mayúsculas', explica: 'useState, tal cual se escribe' },
]

export function InicioPage({ alJugar, alSobrevivir, alEntrenar, alElegirMusica }: Props) {
  const { dificultad, escritura, mundos, marcas } = useProgreso()
  const record = marcas[SUPERVIVENCIA]?.puntos
  return (
    <Cielo imagen={IMAGENES.portada} tema="hielo">
      <Nieve />
      <main className="inicio">
        <div className="inicio-opciones"><Opciones /></div>
        <h1 className="inicio-titulo">Code Zap</h1>
        <p className="inicio-lema">Vienen a por la ciudad. Tu única arma es el teclado.</p>
        <BarraRango />
        <div className="inicio-botones">
          <button className="boton boton-principal" onClick={alJugar}>🚀 Jugar</button>
          <button className="boton" onClick={alSobrevivir}>💀 Supervivencia</button>
          <button className="boton" onClick={alEntrenar}>⌨️ Entrenar dedos</button>
          <button className="boton" onClick={alElegirMusica}>🎵 Música</button>
        </div>
        <div className="inicio-fila">
          <ElegirHeroe />
          <fieldset className="inicio-grupo inicio-velocidad">
            <legend>Planetas</legend>
            <button className="boton" aria-pressed={mundos === 'azar'} onClick={() => cambiarOpcion({ mundos: 'azar' })}>🎲 Van cambiando</button>
            <button className="boton" aria-pressed={mundos === 'fijos'} onClick={() => cambiarOpcion({ mundos: 'fijos' })}>🪐 Fijos</button>
          </fieldset>
        </div>
        <fieldset className="inicio-grupo inicio-velocidad">
          <legend>Qué escribes</legend>
          {ESCRITURAS.map(({ id, nombre, explica }) => (
            <button key={id} className="boton" aria-pressed={escritura === id} onClick={() => cambiarOpcion({ escritura: id })}>{nombre}<small>{explica}</small></button>
          ))}
        </fieldset>
        <fieldset className="inicio-grupo inicio-velocidad">
          <legend>Velocidad de los cometas</legend>
          {(Object.keys(DIFICULTADES) as IdDificultad[]).map((id) => {
            const { nombre, icono, ppm } = DIFICULTADES[id]
            return (
              <button key={id} className="boton" aria-pressed={dificultad === id} onClick={() => cambiarOpcion({ dificultad: id })}>
                {icono} {nombre}<small>{ppm} palabras/min</small>
              </button>
            )
          })}
        </fieldset>
        <p className="inicio-estrellas">⭐ {totalEstrellas(marcas)} de {ESTRELLAS_POSIBLES}{record ? ` · 💀 Récord: ${record.toLocaleString('es')}` : ''}</p>
        <footer>Hecho por <b>Oscar Rodríguez</b></footer>
      </main>
    </Cielo>
  )
}
