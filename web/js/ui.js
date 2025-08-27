// Declaración global de la variable para evitar errores de referencia
let actualizacionEnProgreso = false;

// Variables globales
let actualizacionAutomatica = null;

async function actualizarMonedas() {
    console.log('Iniciando actualización de monedas');
    const loadingMessage = document.getElementById('loading-message');
    const tableResponsive = document.querySelector('.table-responsive');
    const loadingProgress = document.getElementById('loading-progress');
    let progressInterval;
    
    try {
        // Mostrar mensaje de carga y ocultar la tabla
        loadingMessage.style.display = 'block';
        loadingMessage.classList.remove('d-none');
        if (tableResponsive) tableResponsive.classList.add('d-none');
        
        // Reiniciar y mostrar la barra de progreso
        loadingProgress.style.width = '0%';
        let progress = 0;
        
        progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += Math.random() * 5; // Más lento para ver mejor la animación
                loadingProgress.style.width = Math.min(progress, 90) + '%';
            }
        }, 100);

        // Llamar a la API y manejar errores si `api` no está definido
        let data;
        try {
            if (!api || !api.obtenerCotizacionMonedas) {
                throw new Error('La variable api o la función obtenerCotizacionMonedas no están definidas');
            }
            data = await api.obtenerCotizacionMonedas();
            console.log('Datos recibidos:', data);
        } catch (error) {
            console.error('Error al obtener datos de la API:', error);
            mostrarNotificacion('Error', 'No se pudieron obtener los datos de la API', true);
            return;
        }

        // Actualizar la tabla
        const tbody = document.getElementById('monedas-table-body');
        if (tbody && data && data.monedas) {
            tbody.innerHTML = '';
            data.monedas.forEach(moneda => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${moneda.moneda}</td>
                    <td>${moneda.compra}</td>
                    <td>${moneda.venta}</td>
                    <td>${moneda.fecha_hora}</td>
                    <td>${moneda.variacion}</td>
                `;
                tbody.appendChild(row);
            });

            if (data.monedas.length > 0) {
                actualizarCuadroBNA(data.monedas[0]);
            }
        }

        // Mostrar notificación de éxito
        mostrarNotificacion('Actualización exitosa', 'Los datos se han actualizado correctamente');
    } catch (error) {
        console.error('Error al actualizar monedas:', error);
        mostrarNotificacion('Error', 'No se pudieron actualizar los datos', true);
        
        const tbody = document.getElementById('monedas-table-body');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-danger">Error al cargar los datos. Por favor, intente nuevamente.</td></tr>';
        }
    } finally {
        // Detener el intervalo de la barra de progreso
        if (progressInterval) {
            clearInterval(progressInterval);
        }
        
        // Animar la barra al 100% antes de ocultarla
        if (loadingProgress) {
            loadingProgress.style.width = '100%';
            // Dar tiempo para que se vea la barra completa
            await new Promise(resolve => setTimeout(resolve, 300));
        }
        
        // Ocultar mensaje de carga y mostrar tabla
        loadingMessage.classList.add('d-none');
        if (tableResponsive) {
            tableResponsive.classList.remove('d-none');
        }
    }
    
    // Actualizar la tabla
    const tbody = document.getElementById('monedas-table-body');
    if (tbody && data && data.monedas) {
        tbody.innerHTML = '';
        data.monedas.forEach(moneda => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${moneda.moneda}</td>
                <td>${moneda.compra}</td>
                <td>${moneda.venta}</td>
                <td>${moneda.fecha_hora}</td>
                <td>${moneda.variacion}</td>
            `;
            tbody.appendChild(row);
        });
        
        // Actualizar el cuadro azul con el primer registro
        if (data.monedas.length > 0) {
            const dolarBNA = data.monedas[0];
            const compraElement = document.getElementById('dolar-bna-compra');
            const ventaElement = document.getElementById('dolar-bna-venta');
            const fechaElement = document.getElementById('dolar-bna-fecha');
            
            if (compraElement) compraElement.textContent = dolarBNA.compra;
            if (ventaElement) ventaElement.textContent = dolarBNA.venta;
            if (fechaElement) fechaElement.textContent = `Última actualización: ${dolarBNA.fecha_hora}`;
        }
    }
};

// Función para actualizar cauciones
async function actualizarCauciones() {
    console.log('Iniciando actualización de cauciones');
    const tableResponsive = document.querySelector('#cauciones-section .table-responsive');
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'alert alert-info mb-3';
    loadingDiv.id = 'cauciones-loading';
    loadingDiv.innerHTML = `
        <div class="d-flex align-items-center">
            <div class="spinner-border spinner-border-sm me-2" role="status">
                <span class="visually-hidden">Cargando...</span>
            </div>
            <span>Cargando cauciones...</span>
        </div>
        <div class="progress mt-2" style="height: 5px;">
            <div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style="width: 0%"></div>
        </div>
    `;

    try {
        // Mostrar mensaje de carga
        const existingLoading = document.getElementById('cauciones-loading');
        if (existingLoading) {
            existingLoading.remove();
        }
        tableResponsive.parentNode.insertBefore(loadingDiv, tableResponsive);
        tableResponsive.style.display = 'none';

        // Iniciar barra de progreso
        const progressBar = loadingDiv.querySelector('.progress-bar');
        let progress = 0;
        const progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += Math.random() * 5;
                progressBar.style.width = Math.min(progress, 90) + '%';
            }
        }, 100);

        // Obtener datos
        console.log('Llamando a api.obtenerCauciones()...');
        const response = await api.obtenerCauciones();
        console.log('Respuesta de cauciones recibida:', response);

        if (response && response.cauciones) {
            caucionesDatosGlobales = response.cauciones;
            llenarFiltroMonedas(caucionesDatosGlobales);
            renderizarTablaCauciones(caucionesDatosGlobales, 1, filasPorPaginaGlobal);
        } else {
            throw new Error('No se recibieron datos válidos de cauciones');
        }

    } catch (error) {
        console.error('Error al actualizar cauciones:', error);
        mostrarNotificacion('Error', 'No se pudieron actualizar los datos de cauciones', true);

        const tbody = document.getElementById('cauciones-table-body');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger">Error al cargar los datos. Por favor, intente nuevamente.</td></tr>';
        }
    } finally {
        // Completar la barra de progreso
        const progressBar = loadingDiv.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.style.width = '100%';
            await new Promise(resolve => setTimeout(resolve, 300));
        }

        // Mostrar tabla y limpiar
        if (tableResponsive) {
            tableResponsive.style.display = 'block';
            tableResponsive.style.visibility = 'visible';
            tableResponsive.style.opacity = '1';
            console.log('Mostrando tabla de cauciones');
        }
        if (loadingDiv && loadingDiv.parentNode) {
            loadingDiv.remove();
        }
    }
}

// Corregir la referencia al campo cantidad_operaciones
function llenarFiltroMonedas(datos) {
    const filtroMoneda = document.getElementById('filtro-moneda');
    if (!filtroMoneda) {
        console.error('Elemento filtro-moneda no encontrado');
        return;
    }

    console.log('Datos recibidos para llenar el filtro de monedas:', datos);

    if (!Array.isArray(datos)) {
        console.error('Los datos proporcionados no son un arreglo:', datos);
        return;
    }

    // Verificar si los datos contienen el campo "cantidad_operaciones"
    const contieneCampo = datos.every(caucion => 'cantidad_operaciones' in caucion);
    if (!contieneCampo) {
        console.error('Los datos no contienen el campo "cantidad_operaciones":', datos);
        return;
    }

    // Obtener valores únicos del campo "cantidad_operaciones"
    const monedas = [...new Set(datos.map(caucion => caucion["cantidad_operaciones"]))];
    console.log('Monedas únicas encontradas:', monedas);

    // Limpiar opciones existentes
    filtroMoneda.innerHTML = '<option value="">Todas las monedas</option>';

    // Agregar opciones dinámicamente
    monedas.forEach(moneda => {
        const opcion = document.createElement('option');
        opcion.value = moneda;
        opcion.textContent = moneda;
        filtroMoneda.appendChild(opcion);
    });

    // Agregar evento para filtrar la tabla
    filtroMoneda.addEventListener('change', () => {
        const monedaSeleccionada = filtroMoneda.value;
        console.log('Moneda seleccionada para filtrar:', monedaSeleccionada);
        const datosFiltrados = monedaSeleccionada
            ? caucionesDatosGlobales.filter(caucion => caucion["cantidad_operaciones"] === monedaSeleccionada)
            : caucionesDatosGlobales;
        renderizarTablaCauciones(datosFiltrados, 1, filasPorPaginaGlobal);
    });
}

// Función para manejar la paginación de la tabla de cauciones
function paginarCauciones(datos, paginaActual, filasPorPagina) {
    const inicio = (paginaActual - 1) * filasPorPagina;
    const fin = inicio + filasPorPagina;
    return datos.slice(inicio, fin);
}

// Función para renderizar la tabla con paginación
function renderizarTablaCauciones(datos, paginaActual, filasPorPagina) {
    const tbody = document.getElementById('cauciones-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    const datosPaginados = paginarCauciones(datos, paginaActual, filasPorPagina);

    if (datosPaginados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay datos disponibles</td></tr>';
    } else {
        datosPaginados.forEach(caucion => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${caucion.plazo || '-'}</td>
                <td>${caucion.cantidad_operaciones || '-'}</td>
                <td class="text-end">${caucion.monto || '-'}</td>
                <td class="text-end">${caucion.tasa_nominal_anual || '-'}</td>
                <td>${caucion.ultimo_cierre || '-'}</td>
                <td class="text-end">${caucion.tasa_tomadora || '-'}</td>
            `;
            tbody.appendChild(row);
        });
    }

    // Actualizar controles de paginación
    const totalPaginas = Math.ceil(datos.length / filasPorPagina);
    actualizarControlesPaginacion(paginaActual, totalPaginas);
}

// Función para actualizar los controles de paginación
function actualizarControlesPaginacion(paginaActual, totalPaginas) {
    const paginacionDiv = document.getElementById('cauciones-pagination');
    if (!paginacionDiv) {
        console.error('Contenedor de paginación no encontrado');
        return;
    }

    console.log(`Generando controles de paginación: Página actual ${paginaActual}, Total de páginas ${totalPaginas}`);
    paginacionDiv.innerHTML = '';

    for (let i = 1; i <= totalPaginas; i++) {
        const boton = document.createElement('button');
        boton.className = 'btn btn-sm ' + (i === paginaActual ? 'btn-primary' : 'btn-secondary');
        boton.textContent = i;
        boton.addEventListener('click', () => {
            console.log(`Cambiando a la página ${i}`);
            renderizarTablaCauciones(caucionesDatosGlobales, i, filasPorPaginaGlobal);
        });
        paginacionDiv.appendChild(boton);
    }

    console.log('Controles de paginación generados correctamente');
}


// Variables globales para la paginación
let caucionesDatosGlobales = [];
let filasPorPaginaGlobal = 10;

function actualizarCuadroBNA(dolarBNA) {
    console.log('Actualizando cuadro BNA con:', dolarBNA);
    if (!dolarBNA) {
        console.error('No hay datos para actualizar el cuadro BNA');
        return;
    }
    
    try {
        const compraElement = document.getElementById('dolar-bna-compra');
        const ventaElement = document.getElementById('dolar-bna-venta');
        const fechaElement = document.getElementById('dolar-bna-fecha');
        
        console.log('Elementos del DOM:', { compraElement, ventaElement, fechaElement });
        
        if (compraElement) compraElement.textContent = dolarBNA.compra;
        if (ventaElement) ventaElement.textContent = dolarBNA.venta;
        if (fechaElement) fechaElement.textContent = `Última actualización: ${dolarBNA.fecha_hora}`;
    } catch (error) {
        console.error('Error al actualizar el cuadro BNA:', error);
    }
}

// Función para cambiar entre secciones
function cambiarSeccion(seccion) {
    console.log('Cambiando a sección:', seccion);
    
    // Primero, mostrar solo la sección seleccionada
    const todasLasSecciones = document.querySelectorAll('.section-content');
    console.log('Total de secciones encontradas:', todasLasSecciones.length);
    
    todasLasSecciones.forEach(content => {
        if (content.id === seccion + '-section') {
            content.classList.remove('d-none');
            content.style.display = 'block';
            const tabla = content.querySelector('.table-responsive');
            if (tabla) {
                tabla.style.display = 'block';
                tabla.style.visibility = 'visible';
                tabla.classList.remove('d-none');
                console.log(`Tabla en sección ${seccion} configurada como visible:`, {
                    display: tabla.style.display,
                    visibility: tabla.style.visibility,
                    classes: tabla.className
                });
            }
        } else {
            content.classList.add('d-none');
        }
    });    // Mostrar la sección seleccionada
    const selectedSection = document.getElementById(seccion + '-section');
    if (selectedSection) {
        console.log('Mostrando sección:', seccion);
        selectedSection.classList.remove('d-none');
        // Asegurarnos que la tabla en la sección seleccionada sea visible
        const tabla = selectedSection.querySelector('.table-responsive');
        if (tabla) {
            console.log('Asegurando visibilidad de la tabla en', seccion);
            tabla.style.display = 'block';
            tabla.style.visibility = 'visible';
            tabla.classList.remove('d-none');
        }
    }
    
    // Actualizar clase active en la navegación
    document.querySelectorAll('.nav-link').forEach(navLink => {
        if (navLink.getAttribute('data-section') === seccion) {
            navLink.classList.add('active');
        } else {
            navLink.classList.remove('active');
        }
    });
}

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', () => {
    // Configurar navegación
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            
            if (actualizacionEnProgreso) {
                console.log('Actualización en progreso, ignorando clic');
                return;
            }
            
            actualizacionEnProgreso = true;
            const seccion = e.target.getAttribute('data-section');
            
            try {
                // Primero cambiar la sección
                cambiarSeccion(seccion);
                
                // Luego actualizar los datos
                console.log('Cargando datos para sección:', seccion);
                if (seccion === 'monedas') {
                    await actualizarMonedas();
                } else if (seccion === 'cauciones') {
                    await actualizarCauciones();
                } else if (seccion === 'fondos') {
                    await actualizarFondos();
                } else if (seccion === 'configuracion') {
                    await cargarConfiguracion();
                }
            } finally {
                actualizacionEnProgreso = false;
            }
        });
    });
    
    // Cargar datos iniciales
    actualizarMonedas();
    
    // Iniciar actualización automática
    iniciarActualizacionAutomatica();
});

// Ajustar el cálculo del porcentaje para la barra de progreso
// Agregar registros de depuración para verificar el cálculo del porcentaje y la barra de progreso
function iniciarCuentaRegresivaVerificarAlertas() {
    const botonVerificarAlertas = document.getElementById('verificar-alertas');
    const cuentaRegresiva = document.getElementById('cuenta-regresiva');
    const barraProgreso = document.getElementById('barra-progreso');

    if (!botonVerificarAlertas || !cuentaRegresiva || !barraProgreso) {
        return;
    }

    let tiempoRestante = 180; // Tiempo en segundos (3 minutos)

    // Función para actualizar la cuenta regresiva y la barra de progreso
    function actualizarCuentaRegresiva() {
        const minutos = Math.floor(tiempoRestante / 60);
        const segundos = tiempoRestante % 60;
        cuentaRegresiva.textContent = `Tiempo restante: ${minutos}:${segundos < 10 ? '0' : ''}${segundos}`;

        // Calcular porcentaje y actualizar barra de progreso
        const porcentaje = (tiempoRestante / 180) * 100;
        barraProgreso.style.width = `${porcentaje}%`;
        barraProgreso.setAttribute('aria-valuenow', porcentaje);

        if (tiempoRestante === 0) {
            botonVerificarAlertas.click();
            tiempoRestante = 180; // Reiniciar el temporizador
        } else {
            tiempoRestante--;
        }
    }

    // Actualizar cada segundo
    setInterval(actualizarCuentaRegresiva, 1000);
}

// Llamar a la función al cargar la página
window.addEventListener('load', iniciarCuentaRegresivaVerificarAlertas);

// Función para mostrar un loader en la interfaz
function mostrarLoader(mensaje) {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.textContent = mensaje;
        loader.style.display = 'block';
    }
}

// Función para ocultar el loader
function ocultarLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.display = 'none';
    }
}

// Función para mostrar notificaciones
function mostrarNotificacion(titulo, mensaje, esError = false) {
    const notificacion = document.createElement('div');
    notificacion.className = `alert ${esError ? 'alert-danger' : 'alert-success'}`;
    notificacion.textContent = `${titulo}: ${mensaje}`;
    document.body.appendChild(notificacion);

    // Eliminar la notificación después de 5 segundos
    setTimeout(() => {
        notificacion.remove();
    }, 5000);
}

async function actualizarFondos() {
    console.log('Iniciando actualización de fondos');
    const tableResponsive = document.querySelector('#fondos-section .table-responsive');
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'alert alert-info mb-3';
    loadingDiv.id = 'fondos-loading';
    loadingDiv.innerHTML = `
        <div class="d-flex align-items-center">
            <div class="spinner-border spinner-border-sm me-2" role="status">
                <span class="visually-hidden">Cargando...</span>
            </div>
            <span>Cargando fondos...</span>
        </div>
        <div class="progress mt-2" style="height: 5px;">
            <div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style="width: 0%"></div>
        </div>
    `;

    try {
        // Mostrar mensaje de carga
        const existingLoading = document.getElementById('fondos-loading');
        if (existingLoading) {
            existingLoading.remove();
        }
        tableResponsive.parentNode.insertBefore(loadingDiv, tableResponsive);
        tableResponsive.style.display = 'none';

        // Iniciar barra de progreso
        const progressBar = loadingDiv.querySelector('.progress-bar');
        let progress = 0;
        const progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += Math.random() * 5;
                progressBar.style.width = Math.min(progress, 90) + '%';
            }
        }, 100);

        // Obtener datos
        const response = await fetch('http://localhost:5000/api/ObtenerCotizacionFondo');
        if (!response.ok) {
            throw new Error('Error al obtener los datos de fondos');
        }
        const data = await response.json();
        console.log('Datos de fondos recibidos:', data);

        // Buscar el tbody correcto en la sección de fondos
        let tbody = document.getElementById('fondos-table-body');
        
        if (!tbody) {
            // Buscar en la sección de fondos cualquier tbody
            const fondosSection = document.getElementById('fondos-section');
            if (fondosSection) {
                tbody = fondosSection.querySelector('tbody');
                if (tbody) {
                    tbody.id = 'fondos-table-body'; // Asignar ID si no lo tiene
                }
            }
        }
        
        if (tbody && data && data.fondos) {
            // Implementar paginación directamente
            const filasPorPagina = 10;
            let paginaActual = 1;
            
            // Variables para el filtro de mejores fondos
            let mostrarSoloMejoresFondos = false;
            const umbralMejorFondo = 2.0; // Este valor debería venir de la configuración

            function renderizarTablaFondos(pagina) {
                tbody.innerHTML = '';
                const inicio = (pagina - 1) * filasPorPagina;
                const fin = inicio + filasPorPagina;
                
                // Filtrar datos según el estado del botón
                let datosFiltrados = data.fondos;
                if (mostrarSoloMejoresFondos) {
                    datosFiltrados = data.fondos.filter(fondo => {
                        const variacionAnual = parseFloat(fondo.variacion_anual.replace('%', '').replace(',', '.'));
                        return variacionAnual >= umbralMejorFondo;
                    });
                }
                
                const datosPaginados = datosFiltrados.slice(inicio, fin);

                datosPaginados.forEach(fondo => {
                    const variacionAnual = parseFloat(fondo.variacion_anual.replace('%', '').replace(',', '.'));
                    const esMejorFondo = variacionAnual >= umbralMejorFondo;
                    
                    const row = document.createElement('tr');
                    if (esMejorFondo && !mostrarSoloMejoresFondos) {
                        row.className = 'table-success'; // Resaltar en verde los mejores fondos
                    }
                    
                    row.innerHTML = `
                        <td>${fondo.fondo}</td>
                        <td>${fondo.moneda}</td>
                        <td>${fondo.calificacion}</td>
                        <td>${fondo.valor_cuotaparte}</td>
                        <td>${fondo.variacion_diaria}</td>
                        <td class="${esMejorFondo ? 'fw-bold text-success' : ''}">${fondo.variacion_anual}</td>
                        <td>${fondo.patrimonio_neto}</td>
                    `;
                    tbody.appendChild(row);
                });
                
                // Actualizar paginación con los datos filtrados
                actualizarPaginacionConDatos(datosFiltrados);
            }

            function actualizarPaginacionConDatos(datosFiltrados) {
                // Buscar contenedor de paginación existente o crearlo
                let paginacionDiv = document.getElementById('fondos-pagination');
                
                if (!paginacionDiv) {
                    // Buscar en la sección de fondos
                    const fondosSection = document.getElementById('fondos-section');
                    if (fondosSection) {
                        paginacionDiv = document.createElement('div');
                        paginacionDiv.id = 'fondos-pagination';
                        paginacionDiv.className = 'mt-3 d-flex justify-content-center';
                        fondosSection.appendChild(paginacionDiv);
                    } else {
                        console.warn('No se pudo encontrar o crear el contenedor de paginación');
                        return;
                    }
                }
                
                paginacionDiv.innerHTML = '';
                const totalPaginas = Math.ceil(datosFiltrados.length / filasPorPagina);

                for (let i = 1; i <= totalPaginas; i++) {
                    const boton = document.createElement('button');
                    boton.textContent = i;
                    boton.className = `btn btn-sm ${i === paginaActual ? 'btn-primary' : 'btn-secondary'} me-1`;
                    boton.addEventListener('click', () => {
                        paginaActual = i;
                        renderizarTablaFondos(paginaActual);
                    });
                    paginacionDiv.appendChild(boton);
                }
            }

            // Crear el botón "Mejor Fondo"
            function crearBotonMejorFondo() {
                // Verificar si el botón ya existe
                const botonExistente = document.getElementById('btn-mejor-fondo');
                if (botonExistente) {
                    return; // Si ya existe, no crear otro
                }

                const fondosSection = document.getElementById('fondos-section');
                if (fondosSection) {
                    let botonContainer = document.getElementById('fondos-botones');
                    if (!botonContainer) {
                        botonContainer = document.createElement('div');
                        botonContainer.id = 'fondos-botones';
                        botonContainer.className = 'mb-3';
                        fondosSection.insertBefore(botonContainer, fondosSection.firstChild);
                    }

                    const botonMejorFondo = document.createElement('button');
                    botonMejorFondo.id = 'btn-mejor-fondo';
                    botonMejorFondo.className = 'btn btn-outline-success me-2';
                    botonMejorFondo.textContent = 'Mejor Fondo (+2%)';
                    
                    botonMejorFondo.addEventListener('click', () => {
                        mostrarSoloMejoresFondos = !mostrarSoloMejoresFondos;
                        
                        if (mostrarSoloMejoresFondos) {
                            botonMejorFondo.className = 'btn btn-success me-2';
                            botonMejorFondo.textContent = 'Mostrar Todos';
                        } else {
                            botonMejorFondo.className = 'btn btn-outline-success me-2';
                            botonMejorFondo.textContent = 'Mejor Fondo (+2%)';
                        }
                        
                        paginaActual = 1; // Resetear a la primera página
                        renderizarTablaFondos(paginaActual);
                    });

                    botonContainer.appendChild(botonMejorFondo);
                }
            }

            // Crear el botón "Mejor Fondo"
            crearBotonMejorFondo();
            
            // Renderizar la primera página
            renderizarTablaFondos(paginaActual);
            
        } else {
            throw new Error('No se encontraron datos de fondos');
        }

    } catch (error) {
        console.error('Error al actualizar fondos:', error);
        const tbody = document.getElementById('fondos-table-body');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Error al cargar los datos. Por favor, intente nuevamente.</td></tr>';
        }
    } finally {
        // Completar la barra de progreso
        const progressBar = loadingDiv.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.style.width = '100%';
            await new Promise(resolve => setTimeout(resolve, 300));
        }

        // Mostrar tabla y limpiar
        if (tableResponsive) {
            tableResponsive.style.display = 'block';
            tableResponsive.style.visibility = 'visible';
            tableResponsive.style.opacity = '1';
        }
        if (loadingDiv && loadingDiv.parentNode) {
            loadingDiv.remove();
        }
    }
}

// Función de paginación de fondos ahora integrada en actualizarFondos

// ==========================================
// FUNCIONES DE CONFIGURACIÓN
// ==========================================

async function cargarConfiguracion() {
    console.log('Cargando configuración del sistema');
    const loadingDiv = document.getElementById('config-loading');
    const statusDiv = document.getElementById('config-status');
    
    try {
        // Mostrar loading
        if (loadingDiv) {
            loadingDiv.classList.remove('d-none');
        }
        
        // Ocultar mensajes anteriores
        if (statusDiv) {
            statusDiv.classList.add('d-none');
        }

        // Llamar a la API
        const response = await fetch('http://localhost:5000/api/ObtenerConfiguracion');
        if (!response.ok) {
            throw new Error('Error al obtener la configuración');
        }
        
        const data = await response.json();
        console.log('Configuración obtenida:', data);

        // Llenar el formulario con los datos
        if (data.configuracion) {
            llenarFormularioConfiguracion(data.configuracion);
        }

        // Mostrar mensaje de éxito
        mostrarEstadoConfiguracion('Configuración cargada exitosamente', 'success');

    } catch (error) {
        console.error('Error al cargar configuración:', error);
        mostrarEstadoConfiguracion('Error al cargar la configuración: ' + error.message, 'danger');
    } finally {
        // Ocultar loading
        if (loadingDiv) {
            loadingDiv.classList.add('d-none');
        }
    }
}

function llenarFormularioConfiguracion(config) {
    // Logging
    document.getElementById('logging-level').value = config.logging?.level || 'INFO';
    document.getElementById('logging-file-path').value = config.logging?.file_path || '';
    document.getElementById('logging-rotation-when').value = config.logging?.rotation?.when || 'midnight';
    document.getElementById('logging-rotation-interval').value = config.logging?.rotation?.interval || 1;
    document.getElementById('logging-backup-count').value = config.logging?.rotation?.backupCount || 30;
    
    // Server
    document.getElementById('server-host').value = config.server?.host || '127.0.0.1';
    document.getElementById('server-port').value = config.server?.port || 5000;
    document.getElementById('server-debug').checked = config.server?.debug || false;
    
    // Scraping
    document.getElementById('scraping-timeout').value = config.scraping?.timeout || 15;
    document.getElementById('scraping-max-retries').value = config.scraping?.max_retries || 3;
    document.getElementById('scraping-wait-time').value = config.scraping?.wait_time || 2;
    document.getElementById('scraping-url-monedas').value = config.scraping?.urls?.monedas || '';
    document.getElementById('scraping-url-cauciones').value = config.scraping?.urls?.cauciones || '';
    document.getElementById('scraping-url-fondos').value = config.scraping?.urls?.fondos || '';
    
    // Limits
    document.getElementById('limits-max-dolar-records').value = config.limits?.max_dolar_records || 6;
    document.getElementById('limits-caucion-alert-threshold').value = config.limits?.caucion_alert_threshold || 55;
    document.getElementById('limits-cache-duration').value = config.limits?.cache_duration || 60;
    document.getElementById('limits-mejor-fondo-threshold').value = config.limits?.mejor_fondo_threshold || 2.0;
    
    // Email
    document.getElementById('email-smtp-server').value = config.email?.smtp_server || '';
    document.getElementById('email-smtp-port').value = config.email?.smtp_port || 587;
    document.getElementById('email-smtp-username').value = config.email?.smtp_username || '';
    document.getElementById('email-smtp-password').value = config.email?.smtp_password || '';
    document.getElementById('email-from-email').value = config.email?.from_email || '';
    
    // Alert recipients (convertir array a string)
    if (config.email?.alert_recipients && Array.isArray(config.email.alert_recipients)) {
        document.getElementById('email-alert-recipients').value = config.email.alert_recipients.join(', ');
    }
}

function obtenerConfiguracionDelFormulario() {
    // Construir objeto de configuración desde el formulario
    const config = {
        logging: {
            level_1: "INFO", // Mantener level_1 para compatibilidad
            level: document.getElementById('logging-level').value,
            file_path: document.getElementById('logging-file-path').value,
            rotation: {
                when: document.getElementById('logging-rotation-when').value,
                interval: parseInt(document.getElementById('logging-rotation-interval').value),
                backupCount: parseInt(document.getElementById('logging-backup-count').value)
            }
        },
        server: {
            host: document.getElementById('server-host').value,
            port: parseInt(document.getElementById('server-port').value),
            debug: document.getElementById('server-debug').checked
        },
        scraping: {
            timeout: parseInt(document.getElementById('scraping-timeout').value),
            max_retries: parseInt(document.getElementById('scraping-max-retries').value),
            wait_time: parseInt(document.getElementById('scraping-wait-time').value),
            urls: {
                monedas: document.getElementById('scraping-url-monedas').value,
                cauciones: document.getElementById('scraping-url-cauciones').value,
                fondos: document.getElementById('scraping-url-fondos').value
            }
        },
        limits: {
            max_dolar_records: parseInt(document.getElementById('limits-max-dolar-records').value),
            caucion_alert_threshold: parseInt(document.getElementById('limits-caucion-alert-threshold').value),
            cache_duration: parseInt(document.getElementById('limits-cache-duration').value),
            mejor_fondo_threshold: parseFloat(document.getElementById('limits-mejor-fondo-threshold').value)
        },
        email: {
            smtp_server: document.getElementById('email-smtp-server').value,
            smtp_port: parseInt(document.getElementById('email-smtp-port').value),
            smtp_username: document.getElementById('email-smtp-username').value,
            smtp_password: document.getElementById('email-smtp-password').value,
            from_email: document.getElementById('email-from-email').value,
            alert_recipients: document.getElementById('email-alert-recipients').value
                .split(',')
                .map(email => email.trim())
                .filter(email => email.length > 0)
        }
    };
    
    return config;
}

async function guardarConfiguracion() {
    console.log('Guardando configuración del sistema');
    const statusDiv = document.getElementById('config-status');
    
    try {
        // Obtener configuración del formulario
        const configuracion = obtenerConfiguracionDelFormulario();
        
        // Validar que los campos requeridos no estén vacíos
        if (!configuracion.server.host || !configuracion.server.port) {
            throw new Error('Los campos de servidor (host y puerto) son obligatorios');
        }
        
        console.log('Configuración a guardar:', configuracion);

        // Mostrar loading en el botón
        const botonGuardar = document.querySelector('button[onclick="guardarConfiguracion()"]');
        const textoOriginal = botonGuardar.innerHTML;
        botonGuardar.innerHTML = '<div class="spinner-border spinner-border-sm me-1"></div> Guardando...';
        botonGuardar.disabled = true;

        // Llamar a la API
        const response = await fetch('http://localhost:5000/api/ActualizarConfiguracion', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(configuracion)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error al guardar la configuración');
        }

        const result = await response.json();
        console.log('Configuración guardada:', result);

        // Mostrar mensaje de éxito
        mostrarEstadoConfiguracion('Configuración guardada exitosamente', 'success');
        
        // Opcional: Recargar la página después de unos segundos para aplicar cambios
        setTimeout(() => {
            if (confirm('La configuración se ha guardado. ¿Desea recargar la página para aplicar los cambios?')) {
                location.reload();
            }
        }, 2000);

    } catch (error) {
        console.error('Error al guardar configuración:', error);
        mostrarEstadoConfiguracion('Error al guardar la configuración: ' + error.message, 'danger');
    } finally {
        // Restaurar botón
        const botonGuardar = document.querySelector('button[onclick="guardarConfiguracion()"]');
        if (botonGuardar) {
            botonGuardar.innerHTML = '<i class="fas fa-save"></i> Guardar';
            botonGuardar.disabled = false;
        }
    }
}

function mostrarEstadoConfiguracion(mensaje, tipo) {
    const statusDiv = document.getElementById('config-status');
    if (statusDiv) {
        statusDiv.className = `alert alert-${tipo}`;
        statusDiv.textContent = mensaje;
        statusDiv.classList.remove('d-none');
        
        // Auto-ocultar después de 5 segundos si es success
        if (tipo === 'success') {
            setTimeout(() => {
                statusDiv.classList.add('d-none');
            }, 5000);
        }
    }
}
