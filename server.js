import express from 'express'
import bodyParser from 'body-parser'
import { readFile, writeFile } from 'fs/promises'

const PORT = 8080
const app = express()
const MOVIES_FILE = './movies.json'
const REVIEWS_FILE = './reviews.json'

app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: false }))

let movies = []
let reviews = []

// Cargar datos al arrancar
async function load() {
  try {
    movies = JSON.parse(await readFile(MOVIES_FILE, 'utf8'))
    reviews = JSON.parse(await readFile(REVIEWS_FILE, 'utf8'))
    console.log('Datos cargados desde archivos JSON')
  } catch {
    movies = []
    reviews = []
    console.log('No hay datos previos, empezando con catálogo vacío')
  }
}

// Guardar datos en disco
async function save() {
  await writeFile(MOVIES_FILE, JSON.stringify(movies), 'utf8')
  await writeFile(REVIEWS_FILE, JSON.stringify(reviews), 'utf8')
}

// GET / — Hola mundo
app.get('/', (req, res) => {
  res.send('Hello World! I am running locally')
})

// GET /movie — Listar películas con filtros opcionales
app.get('/movie', (req, res) => {
  const { genre, year, incinema } = req.query
  let result = [...movies]
  if (genre !== undefined) result = result.filter(m => m.genre === genre)
  if (year !== undefined) result = result.filter(m => m.year === parseInt(year))
  if (incinema !== undefined) result = result.filter(m => m.incinema === (incinema === 'true'))
  res.send(result)
})

// PUT /movie/:id — Crear o actualizar película
app.put('/movie/:id', async (req, res) => {
  const id = req.params.id
  const { title, genre, year, incinema } = req.body
  const idx = movies.findIndex(m => m.id === id)
  if (idx === -1) {
    movies.push({ id, title, genre, year, incinema })
    await save()
    res.send({ result: 'created', id })
  } else {
    movies[idx] = { id, title, genre, year, incinema }
    await save()
    res.send({ result: 'updated', id })
  }
})

// DELETE /movie/:id — Eliminar película y sus reviews
app.delete('/movie/:id', async (req, res) => {
  const id = req.params.id
  const idx = movies.findIndex(m => m.id === id)
  if (idx === -1) return res.status(404).send({ error: 'Movie not found' })
  movies.splice(idx, 1)
  reviews = reviews.filter(r => r.movieId !== id)
  await save()
  res.send({ result: 'deleted', id })
})

// GET /review/:movieId — Listar reviews de una película
app.get('/review/:movieId', (req, res) => {
  const { movieId } = req.params
  if (!movies.some(m => m.id === movieId)) return res.status(404).send({ error: 'Movie not found' })
  res.send(reviews.filter(r => r.movieId === movieId))
})

// PUT /review/:movieId — Añadir review
app.put('/review/:movieId', async (req, res) => {
  const { movieId } = req.params
  const { rating, comment } = req.body
  if (!movies.some(m => m.id === movieId)) return res.status(404).send({ error: 'Movie not found' })
  if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) return res.status(400).send({ error: 'Rating must be integer between 1 and 5' })
  reviews.push({ movieId, rating: Number(rating), comment })
  await save()
  res.send({ result: 'review added' })
})

// DELETE /review/:movieId — Eliminar todas las reviews de una película
app.delete('/review/:movieId', async (req, res) => {
  const { movieId } = req.params
  if (!movies.some(m => m.id === movieId)) return res.status(404).send({ error: 'Movie not found' })
  reviews = reviews.filter(r => r.movieId !== movieId)
  await save()
  res.send({ result: 'reviews deleted', movieId })
})

// GET /rating/:movieId — Media de valoraciones
app.get('/rating/:movieId', (req, res) => {
  const { movieId } = req.params
  if (!movies.some(m => m.id === movieId)) return res.status(404).send({ error: 'Movie not found' })
  const movieReviews = reviews.filter(r => r.movieId === movieId)
  const average = movieReviews.length === 0 ? 0 : movieReviews.reduce((a, r) => a + r.rating, 0) / movieReviews.length
  res.send({ movie: movieId, reviews: movieReviews.length, average: Math.round(average * 10) / 10 })
})

// GET /stats — Estadísticas globales
app.get('/stats', (req, res) => {
  const average = reviews.length === 0 ? 0 : reviews.reduce((a, r) => a + r.rating, 0) / reviews.length
  res.send({ movies: movies.length, reviews: reviews.length, averagerating: Math.round(average * 10) / 10 })
})

// GET /search?text= — Buscar por texto en comentarios
app.get('/search', (req, res) => {
  const { text } = req.query
  if (!text) return res.status(400).send({ error: 'text parameter required' })
  const result = movies.map(m => {
    const matches = reviews.filter(r => r.movieId === m.id && r.comment.toLowerCase().includes(text.toLowerCase())).length
    return { id: m.id, title: m.title, matches }
  }).filter(m => m.matches > 0)
  res.send(result)
})

// Arrancar servidor
load().then(() => {
  app.listen(PORT, () => console.log(`Listening at http://localhost:${PORT}`))
})
