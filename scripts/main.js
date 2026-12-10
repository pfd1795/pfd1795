// Punto de entrada del sitio. Se carga con "defer", así que el HTML ya está listo.

console.log('¡Hola, mundo!');

// Muestra el año actual en el pie de página.
document.getElementById('anio').textContent = new Date().getFullYear();
