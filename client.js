import axios from 'axios'

const server = 'http://localhost:8080'

async function main() {
  try {
    // 1. Prueba de conexión
    console.log('\n--- Prueba de conexión ---')
    const hello = await axios.get(server)
    console.log(hello.data)

    // 2. Crear películas
    console.log('\n--- Crear películas ---')
    console.log((await axios.put(`${server}/movie/m1`, { title: 'Inception', genre: 'sci-fi', year: 2010, incinema: false })).data)
    console.log((await axios.put(`${server}/movie/m2`, { title: 'Dune 2', genre: 'sci-fi', year: 2024, incinema: true })).data)
    console.log((await axios.put(`${server}/movie/m3`, { title: 'Titanic', genre: 'drama', year: 1997, incinema: false })).data)

    // 3. Listar todas las películas
    console.log('\n--- Listar todas las películas ---')
    console.log((await axios.get(`${server}/movie`)).data)

    // 4. Filtrar películas
    console.log('\n--- Filtrar por género sci-fi ---')
    console.log((await axios.get(`${server}/movie?genre=sci-fi`)).data)

    console.log('\n--- Filtrar por año 2024 ---')
    console.log((await axios.get(`${server}/movie?year=2024`)).data)

    console.log('\n--- Filtrar películas en cartelera ---')
    console.log((await axios.get(`${server}/movie?incinema=true`)).data)

    // 5. Añadir reviews
    console.log('\n--- Añadir reviews ---')
    console.log((await axios.put(`${server}/review/m1`, { rating: 5, comment: 'Excelente película' })).data)
    console.log((await axios.put(`${server}/review/m1`, { rating: 4, comment: 'Muy entretenida' })).data)
    console.log((await axios.put(`${server}/review/m2`, { rating: 3, comment: 'Excelente pero larga' })).data)
    console.log((await axios.put(`${server}/review/m3`, { rating: 5, comment: 'Una obra maestra' })).data)

    // 6. Listar reviews de una película
    console.log('\n--- Reviews de m1 ---')
    console.log((await axios.get(`${server}/review/m1`)).data)

    // 7. Media de valoraciones
    console.log('\n--- Media de m1 ---')
    console.log((await axios.get(`${server}/rating/m1`)).data)

    // 8. Estadísticas globales
    console.log('\n--- Stats globales ---')
    console.log((await axios.get(`${server}/stats`)).data)

    // 9. Búsqueda en comentarios
    console.log('\n--- Buscar "excelente" en comentarios ---')
    console.log((await axios.get(`${server}/search?text=excelente`)).data)

    // 10. Actualizar película
    console.log('\n--- Actualizar m1 ---')
    console.log((await axios.put(`${server}/movie/m1`, { title: 'Inception', genre: 'sci-fi', year: 2010, incinema: true })).data)

    // 11. Borrar reviews de m2
    console.log('\n--- Borrar reviews de m2 ---')
    console.log((await axios.delete(`${server}/review/m2`)).data)

    // 12. Borrar película m3
    console.log('\n--- Borrar película m3 ---')
    console.log((await axios.delete(`${server}/movie/m3`)).data)

    // 13. Estado final
    console.log('\n--- Estado final ---')
    console.log((await axios.get(`${server}/movie`)).data)
    console.log((await axios.get(`${server}/stats`)).data)

  } catch (err) {
    console.error('Error:', err.response?.data || err.message)
  }
}

main()
