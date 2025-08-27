// Configuración de la API
const API_BASE_URL = 'http://localhost:5000/api';

// Funciones para interactuar con la API
let lastData = null;
const api = {
    // Obtener cotización de monedas
    async obtenerCotizacionMonedas() {
        try {
            const response = await fetch(`${API_BASE_URL}/ObtenerCotizacionDolar`);
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error al obtener cotizaciones:', error);
            throw error;
        }
    },

    // Obtener cauciones
    async obtenerCauciones() {
        try {
            console.log('Iniciando solicitud a', `${API_BASE_URL}/ObtenerCotizacionCaucion`);
            const response = await fetch(`${API_BASE_URL}/ObtenerCotizacionCaucion`);
            console.log('Respuesta recibida:', response);
            
            if (!response.ok) {
                console.error('Error en la respuesta:', response.status, response.statusText);
                const text = await response.text();
                console.error('Contenido de la respuesta:', text);
                throw new Error(`Error HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('Datos recibidos:', data);
            
            // Verificar si tenemos datos de cauciones
            if (!data.cauciones) {
                console.error('La respuesta no contiene cauciones:', data);
                throw new Error('La respuesta no contiene datos de cauciones');
            }

            // Mostrar el primer elemento para depuración
            if (data.cauciones.length > 0) {
                console.log('Ejemplo de caucion:', JSON.stringify(data.cauciones[0], null, 2));
            }
            
            return data;
        } catch (error) {
            console.error('Error detallado al obtener cauciones:', error);
            throw error;
        }
    },

    // Obtener fondos
    async obtenerFondos() {
        try {
            const response = await fetch(`${API_BASE_URL}/ObtenerCotizacionFondo`);
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error al obtener fondos:', error);
            throw error;
        }
    },

    // Verificar alertas de cauciones
    async verificarAlertasCauciones() {
        try {
            const response = await fetch(`${API_BASE_URL}/AvisoMailCaucion`);
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error al verificar alertas:', error);
            throw error;
        }
    }
};
