// Elegir la música: escuchar cada canción, marcar las que gustan y decidir cuáles suenan.
import { Cielo } from '../../components/Cielo'
import { Opciones } from '../../components/Opciones'
import { IMAGENES } from '../../data/imagenes'
import { CANCIONES, IDS_CANCIONES, type IdCancion } from '../../data/musica'
import { GENEROS, type Genero } from '../../data/musica/tipos'
import { escuchar, useCancion } from '../../store/disco'
import { alternarFavorita, cambiarOpcion, useProgreso } from '../../store/progreso'
import type { ModoMusica } from '../../types/juego'
import './Musica.css'

const MODOS: Record<ModoMusica, { nombre: string; explica: string }> = {
  nivel: { nombre: '🗺️ La de cada nivel', explica: 'cada misión tiene la suya' },
  azar: { nombre: '🎲 Al azar', explica: 'una distinta en cada batalla' },
  favoritas: { nombre: '❤️ Mis favoritas', explica: 'solo las que marques' },
}

export function MusicaPage({ alVolver }: { alVolver: () => void }) {
  const { modoMusica, favoritas } = useProgreso()
  const suena = useCancion()
  const pintar = (id: IdCancion) => {
    const { nombre } = CANCIONES[id]
    const gusta = favoritas.includes(id)
    return (
      <li key={id} className={suena === id ? 'suena' : ''}>
        <button className="musica-nombre" aria-pressed={suena === id} onClick={() => escuchar(id)}>{suena === id ? '🔊' : '▶️'} {nombre}</button>
        <button className="musica-corazon" aria-pressed={gusta} aria-label={`Me gusta ${nombre}`} onClick={() => alternarFavorita(id)}>{gusta ? '❤️' : '🤍'}</button>
      </li>
    )
  }
  return (
    <Cielo imagen={IMAGENES.fondoJefe} tema="volcan">
      <main className="musica">
        <div className="barra"><button className="boton" onClick={alVolver}>← Inicio</button><h1>🎵 Música</h1><Opciones /></div>
        <section className="panel musica-caja">
          <div className="musica-modos" role="group" aria-label="Qué suena en las batallas">
            {(Object.keys(MODOS) as ModoMusica[]).map((modo) => (
              <button key={modo} className="boton" aria-pressed={modoMusica === modo} onClick={() => cambiarOpcion({ modoMusica: modo })}>
                {MODOS[modo].nombre}<small>{MODOS[modo].explica}</small>
              </button>
            ))}
          </div>
          {modoMusica === 'favoritas' && favoritas.length === 0 ? <p className="musica-aviso">Marca alguna con el corazón. Mientras tanto suena la de cada nivel.</p> : null}
          <div className="musica-generos">
            {(Object.keys(GENEROS) as Genero[]).map((genero) => (
              <section key={genero}>
                <h2>{GENEROS[genero].icono} {GENEROS[genero].nombre}</h2>
                <ul>{IDS_CANCIONES.filter((id) => CANCIONES[id].genero === genero).map(pintar)}</ul>
              </section>
            ))}
          </div>
        </section>
      </main>
    </Cielo>
  )
}
