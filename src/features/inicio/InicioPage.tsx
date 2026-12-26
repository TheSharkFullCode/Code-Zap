// Portada: tu rango, el piloto, la velocidad y las tres formas de jugar.
import { BarraRango } from '../../components/BarraRango'
import { Cielo } from '../../components/Cielo'
import { Opciones } from '../../components/Opciones'
import { DIFICULTADES } from '../../data/ajustes'
import { IMAGENES } from '../../data/imagenes'
import { SUPERVIVENCIA } from '../../data/modos'
import { cambiarOpcion, ESTRELLAS_POSIBLES, totalEstrellas, useProgreso } from '../../store/progreso'
import type { IdDificultad } from '../../types/juego'
import { ElegirHeroe } from './ElegirHeroe'
import './Inicio.css'

interface Props { alJugar: () => void; alSobrevivir: () => void; alEntrenar: () => void; alElegirMusica: () => void }

export function InicioPage({ alJugar, alSobrevivir, alEntrenar, alElegirMusica }: Props) {
  const { dificultad, escritura, mundos, marcas } = useProgreso()
  const record = marcas[SUPERVIVENCIA]?.puntos
  return (
    <Cielo imagen={IMAGENES.portada} tema="hielo">
      <main className="inicio">
        <div className="inicio-opciones"><Opciones /></div>
        <h1 className="inicio-titulo">Code Zap</h1>
        <p className="inicio-lema">Vienen a por la ciudad. Tu única arma es el teclado.</p>
        <BarraRango />
        <ElegirHeroe />
        <div className="inicio-fila">
        <fieldset className="inicio-grupo inicio-velocidad">
          <legend>Qué escribes</legend>
          <button className="boton" aria-pressed={escritura === 'palabras'} onClick={() => cambiarOpcion({ escritura: 'palabras' })}>
            🔤 Solo palabras<small>los símbolos se ponen solos</small>
          </button>
          <button className="boton" aria-pressed={escritura === 'codigo'} onClick={() => cambiarOpcion({ escritura: 'codigo' })}>
            {'{ }'} Código completo<small>con llaves, corchetes y todo</small>
          </button>
        </fieldset>
        <fieldset className="inicio-grupo inicio-velocidad">
          <legend>Planetas</legend>
          <button className="boton" aria-pressed={mundos === 'azar'} onClick={() => cambiarOpcion({ mundos: 'azar' })}>🎲 Van cambiando<small>mundos al azar</small></button>
          <button className="boton" aria-pressed={mundos === 'fijos'} onClick={() => cambiarOpcion({ mundos: 'fijos' })}>🪐 Fijos<small>cada mundo, el suyo</small></button>
        </fieldset>
        </div>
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
        <div className="inicio-botones">
          <button className="boton boton-principal" onClick={alJugar}>🚀 Jugar</button>
          <button className="boton" onClick={alSobrevivir}>💀 Supervivencia</button>
          <button className="boton" onClick={alEntrenar}>⌨️ Entrenar dedos</button>
          <button className="boton" onClick={alElegirMusica}>🎵 Música</button>
        </div>
        <p className="inicio-estrellas">⭐ {totalEstrellas(marcas)} de {ESTRELLAS_POSIBLES}{record ? ` · 💀 Récord: ${record.toLocaleString('es')}` : ''}</p>
        <footer>Hecho por <b>Oscar Rodríguez</b></footer>
      </main>
    </Cielo>
  )
}
