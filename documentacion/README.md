# API de Cotizaciones - Flask + Selenium

Este proyecto expone una API REST en Python usando Flask y Selenium para obtener datos de cotizaciones desde distintas páginas de InvertirOnline.

## Endpoints disponibles

### 1. `/api/ObtenerFondosRentables`
- **Método:** GET
- **Descripción:** Devuelve todos los fondos de la tabla de fondos comunes de inversión.
- **Parámetros opcionales:**
  - `objetivo` (float): Si se indica, solo retorna los fondos cuya variación es mayor o igual a este valor.
- **Ejemplo:**
  - `/api/ObtenerFondosRentables`
  - `/api/ObtenerFondosRentables?objetivo=1.2`
- **Respuesta:**
```json
{
  "fondos_rentables": [
    {
      "simbolo": "...",
      "tipo_y_moneda": "...",
      "horizonte_inversion": "...",
      "variacion": "...",
      "mes": "...",
      "ytd": "...",
      "plazo_rescate": "..."
    },
    ...
  ]
}
```

### 2. `/api/ObtenerCotizacionCaucion`
- **Método:** GET
- **Descripción:** Devuelve los primeros 5 registros de la tabla de cauciones.
- **Respuesta:**
```json
{
  "registros": [
    {
      "plazo": "...",
      "moneda": "...",
      "tasa_tomadora": "..."
    },
    ...
  ]
}
```

### 3. `/api/ObtenerCotizacionDolar`
- **Método:** GET
- **Descripción:** Devuelve los primeros 5 registros de la tabla de monedas (dólar y otras).
- **Respuesta:**
```json
{
  "monedas": [
    {
      "moneda": "...",
      "compra": "...",
      "venta": "...",
      "fecha_hora": "...",
      "variacion": "..."
    },
    ...
  ]
}
```

## Requisitos
- Python 3.8+
- Google Chrome instalado
- Paquetes: flask, flask-restx, selenium, webdriver-manager, requests, beautifulsoup4, lxml

## Instalación
1. Crear y activar un entorno virtual:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate  # En Windows
   ```
2. Instalar dependencias:
   ```bash
   pip install -r requirements.txt
   ```

## Ejecución
```bash
python app.py
```

## Uso de Swagger
Accede a `http://127.0.0.1:5000/` para ver la documentación interactiva y probar los endpoints.

---

**Nota:** Los endpoints que usan Selenium pueden tardar unos segundos en responder y requieren que Google Chrome esté instalado en el sistema.
