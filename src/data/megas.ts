// Lo que llevan escrito los asteroides gigantes del villano: funciones completas y cortas. Un test comprueba que son JavaScript válido.
export type Programa = readonly string[]

/** Las de cada jefe repasan lo que se aprende en su mundo. */
export const MEGAS_DE_JEFE: Record<string, readonly Programa[]> = {
  'jefe-basico': [
    ['function sumar(a, b) {', 'return a + b', '}'],
    ['const doble = (n) => n * 2'],
    ['if (nota >= 5) {', 'console.log("Aprobado")', '}'],
  ],
  'jefe-bucles': [
    ['for (let i = 0; i < 3; i++) {', 'console.log(i)', '}'],
    ['while (vidas > 0) {', 'vidas--', '}'],
    ['if (n % 2 === 0) {', 'pares.push(n)', '}'],
  ],
  'jefe-arrays': [
    ['const dobles = nums.map((n) => n * 2)'],
    ['lista.forEach((item) => {', 'console.log(item)', '})'],
    ['const caros = lista', '.filter((item) => item.price > 10)'],
  ],
  'jefe-react': [
    ['function Titulo({ texto }) {', 'return <h1>{texto}</h1>', '}'],
    ['const [total, setTotal] = useState(0)'],
    ['<button onClick={sumar}>', 'Sumar', '</button>'],
  ],
  'jefe-proyectos': [
    ['async function cargar() {', 'const res = await fetch(url)', 'return res.json()', '}'],
    ['useEffect(() => {', 'cargar()', '}, [])'],
    ['try {', 'await guardar(datos)', '} catch (error) {', 'setError(error.message)', '}'],
  ],
}

export const TODOS_LOS_MEGAS: readonly Programa[] = Object.values(MEGAS_DE_JEFE).flat()
