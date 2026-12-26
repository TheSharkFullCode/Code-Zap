// Antes de jugar: qué es el concepto y el código que vas a escribir.
import { Cielo } from '../../components/Cielo'
import { Codigo } from '../../components/Codigo'
import { FONDOS } from '../../data/imagenes'
import type { Mundo, Nivel } from '../../types/juego'
import './Mapa.css'

interface Props { mundo: Mundo; nivel: Nivel; indice: number; alJugar: () => void; alVolver: () => void }

export function MisionPage({ mundo, nivel, indice, alJugar, alVolver }: Props) {
  return (
    <Cielo imagen={FONDOS[mundo.tema]} tema={mundo.tema}>
      <main className="mision">
        <div className="barra"><button className="boton" onClick={alVolver}>← Mapa</button></div>
        <article className="panel mision-caja">
          <p className="mision-ruta">{mundo.icono} {mundo.nombre} · Misión {indice + 1} de {mundo.niveles.length}</p>
          <h1>{nivel.titulo}</h1>
          <p className="mision-concepto">💡 {nivel.concepto}</p>
          <a href={nivel.fuente} target="_blank" rel="noopener noreferrer">📖 Documentación oficial</a>
          <pre className="mision-codigo">{nivel.lineas.map(([codigo], i) => <div key={i}><Codigo texto={codigo} /></div>)}</pre>
          <button className="boton boton-principal" autoFocus onClick={alJugar}>☄️ Defender la ciudad</button>
        </article>
      </main>
    </Cielo>
  )
}
