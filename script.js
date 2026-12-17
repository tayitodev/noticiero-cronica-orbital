const API_URL = 'https://api.spaceflightnewsapi.net/v4/articles/';

const contenedorNoticias = document.getElementById('contenedor-noticias');
const estadoMensaje = document.getElementById('estado-mensaje');
const btnRefrescar = document.getElementById('btn-refrescar');
const formBusqueda = document.getElementById('form-busqueda');
const inputBusqueda = document.getElementById('input-busqueda');
const fechaHoy = document.getElementById('fecha-hoy');

// Muestra la fecha actual en la cabecera editorial
function colocarFechaActual() {
    const hoy = new Date();
    fechaHoy.textContent = hoy.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).toUpperCase();
}

// Muestra mensajes de estado (cargando, error o sin resultados)
function mostrarEstado(texto, tipo) {
    estadoMensaje.textContent = texto;
    estadoMensaje.className = `estado-${tipo}`;
}

function ocultarEstado() {
    estadoMensaje.textContent = '';
    estadoMensaje.className = 'estado-oculto';
}

// Formatea la fecha ISO recibida del JSON
function formatearFecha(fechaISO) {
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Recorta resúmenes largos para mantener uniformidad visual
function recortarTexto(texto, limite = 155) {
    if (!texto) return 'Sin descripción disponible.';
    return texto.length > limite ? texto.slice(0, limite).trim() + '...' : texto;
}

// Renderiza las tarjetas de noticias en el DOM
function renderizarNoticias(articulos) {
    contenedorNoticias.innerHTML = '';

    articulos.forEach(noticia => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tarjeta-noticia';

        tarjeta.innerHTML = `
            <img 
                src="${noticia.image_url}" 
                alt="${noticia.title}" 
                class="noticia-imagen"
                onerror="this.src='https://via.placeholder.com/400x200/0e131f/00e5ff?text=Sin+imagen'">
            <div class="noticia-cuerpo">
                <div class="noticia-meta">
                    <span class="noticia-fuente">${noticia.news_site}</span>
                    <span>${formatearFecha(noticia.published_at)}</span>
                </div>
                <h2 class="noticia-titulo">
                    <a href="${noticia.url}" target="_blank" rel="noopener noreferrer">
                        ${noticia.title}
                    </a>
                </h2>
                <p class="noticia-resumen">${recortarTexto(noticia.summary)}</p>
                <a href="${noticia.url}" target="_blank" rel="noopener noreferrer" class="noticia-enlace">
                    Leer artículo completo →
                </a>
            </div>
        `;

        contenedorNoticias.appendChild(tarjeta);
    });
}

// Función principal: obtiene noticias en formato JSON usando Fetch
async function cargarNoticias(terminoBusqueda = '') {
    btnRefrescar.disabled = true;
    contenedorNoticias.innerHTML = '';
    mostrarEstado('Sincronizando últimas noticias...', 'cargando');

    try {
        let url = `${API_URL}?limit=9`;
        if (terminoBusqueda.trim() !== '') {
            url += `&search=${encodeURIComponent(terminoBusqueda.trim())}`;
        }

        const respuesta = await fetch(url);

        // Validar respuesta HTTP exitosa
        if (!respuesta.ok) {
            throw new Error(`Error del servidor (código ${respuesta.status})`);
        }

        const datos = await respuesta.json();

        // Validar si la API devolvió resultados
        if (!datos.results || datos.results.length === 0) {
            mostrarEstado('No se encontraron noticias disponibles para esta búsqueda.', 'vacio');
            return;
        }

        ocultarEstado();
        renderizarNoticias(datos.results);

    } catch (error) {
        console.error('Error al obtener las noticias:', error);
        mostrarEstado(
            'No fue posible conectar con el servicio de noticias. Verifica tu conexión o intenta actualizar más tarde.',
            'error'
        );
    } finally {
        btnRefrescar.disabled = false;
    }
}

// Evento para refrescar noticias sin recargar la página
btnRefrescar.addEventListener('click', () => {
    cargarNoticias(inputBusqueda.value);
});

// Evento para filtrar noticias desde el buscador
formBusqueda.addEventListener('submit', (evento) => {
    evento.preventDefault();
    cargarNoticias(inputBusqueda.value);
});

// Inicializar fecha y cargar noticias al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    colocarFechaActual();
    cargarNoticias();
});
