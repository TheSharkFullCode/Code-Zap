// Fin de la misión: cifras, lo que hace el código y la explicación de cada línea, sin prisa.
import { BarraRango } from '../../components/BarraRango'
import { Cielo } from '../../components/Cielo'
import { Codigo } from '../../components/Codigo'
import { Estrellas } from '../../components/Estrellas'
import { MOTOR, PRECISION_ESTRELLA } from '../../data/ajustes'
import { FONDOS, IMAGENES } from '../../data/imagenes'
import type { Rango } from '../../lib/rangos'
import type { Nivel, Resumen } from '../../types/juego'
import './Resultado.css'

interface Props { resumen: Resumen; nivel: Nivel | null; supervivencia: boolean; memoria: boolean; record: boolean; ascenso: Rango | null; alSeguir: (() => void) | null; alRepetir: () => void; alRecordar: (() => void) | null; alSalir: () => void }

function Cifras({ resumen }: { resumen: Resumen }) {
  const cifras = [
    ['Puntos', resumen.puntos.toLocaleString('es')], ['Palabras por minuto', resumen.ppm], ['Precisión', `${resumen.precision}%`],
    ['Mejor combo', resumen.comboMax], ['Ciudades a salvo', `${resumen.ciudadesVivas}/${MOTOR.ciudades}`], ['Cometas que cayeron', resumen.perdidas],
  ]
  return <dl className="cifras">{cifras.map(([nombre, valor]) => <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></div>)}</dl>
}

export function ResultadoPage({ resumen, nivel, supervivencia, memoria, record, ascenso, alSeguir, alRepetir, alRecordar, alSalir }: Props) {
  const { victoria, estrellas } = resumen
  return (
    <Cielo imagen={victoria ? FONDOS.hielo : IMAGENES.fondoJefe} tema={victoria ? 'hielo' : 'volcan'}>
      <main className="resultado">
        <section className="panel resultado-caja">
          <h1>{victoria ? (memoria ? '🧠 ¡Te lo sabes de memoria!' : '🏆 ¡Misión cumplida!') : supervivencia ? '💀 Hasta aquí has llegado' : '💥 La ciudad ha caído'}</h1>
          {record ? <p className="premio">🏅 ¡Nuevo récord!</p> : null}
          {ascenso ? <p className="premio">{ascenso.icono} ¡Asciendes a {ascenso.nombre}!</p> : null}
          {victoria && !memoria ? <p className="resultado-estrellas"><Estrellas ganadas={estrellas} /></p> : null}
          <p>{victoria && memoria ? 'Has escrito de cabeza las palabras que faltaban.' : victoria
            ? `⭐ por ganar, ⭐ por llegar al ${PRECISION_ESTRELLA} % de precisión y ⭐ por salvar todas las ciudades.`
            : supervivencia ? `Has aguantado ${resumen.destruidos} cometas.` : 'Vuelve a intentarlo. Fíjate primero en el cometa más bajo.'}</p>
          <Cifras resumen={resumen} />
          <BarraRango />
          <div className="resultado-botones">
            {alSeguir ? <button className="boton boton-principal" autoFocus onClick={alSeguir}>Siguiente misión →</button> : null}
            <button className={`boton ${alSeguir ? '' : 'boton-principal'}`} onClick={alRepetir}>🔄 Repetir</button>
            {victoria && !memoria && alRecordar ? <button className="boton" onClick={alRecordar}>🧠 Reto de memoria</button> : null}
            <button className="boton" onClick={alSalir}>Salir</button>
          </div>
        </section>
        {nivel ? (
          <section className="panel resultado-caja">
            <h2>{victoria ? 'Lo que has escrito' : 'El código de esta misión'}</h2>
            <p>💡 {nivel.concepto}</p>
            <ol className="explicado">
              {nivel.lineas.map(([codigo, explicacion], i) => <li key={i}><Codigo texto={codigo} /><span>{explicacion}</span></li>)}
            </ol>
            <h2>{nivel.salida ? 'Lo que sale en la consola' : 'Lo que hace'}</h2>
            {nivel.salida ? <pre className="consola">{nivel.salida.join('\n')}</pre> : <p>{nivel.resultado}</p>}
          </section>
        ) : null}
      </main>
    </Cielo>
  )
}
