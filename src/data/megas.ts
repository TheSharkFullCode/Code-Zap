// Los asteroides gigantes de supervivencia: funciones completas y cortas. En los desafíos, el gigante lleva el código del nivel. Un test comprueba que son JavaScript válido.
export const MEGAS: readonly (readonly string[])[] = [
  ['function sumar(a, b) {', '  return a + b', '}'],
  ['const doble = (n) => n * 2'],
  ['if (nota >= 5) {', '  console.log("Aprobado")', '}'],
  ['for (let i = 0; i < 3; i++) {', '  console.log(i)', '}'],
  ['while (vidas > 0) {', '  vidas--', '}'],
  ['if (n % 2 === 0) {', '  pares.push(n)', '}'],
  ['const dobles = nums.map((n) => n * 2)'],
  ['lista.forEach((item) => {', '  console.log(item)', '})'],
  ['const caros = lista', '  .filter((item) => item.price > 10)'],
  ['function Titulo({ texto }) {', '  return <h1>{texto}</h1>', '}'],
  ['const [total, setTotal] = useState(0)'],
  ['<button onClick={sumar}>', '  Sumar', '</button>'],
  ['async function cargar() {', '  const res = await fetch(url)', '  return res.json()', '}'],
  ['useEffect(() => {', '  cargar()', '}, [])'],
  ['try {', '  await guardar(datos)', '} catch (error) {', '  setError(error.message)', '}'],
]
