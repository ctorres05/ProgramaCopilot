# ProgramaCopilot

Aplicación de scraping financiero con Flask y interfaz web moderna.

## Descripción

Esta aplicación permite obtener y mostrar información financiera actualizada incluyendo:

- 💰 Cotizaciones de monedas (Dólar, Euro, etc.)
- 📈 Datos de cauciones 
- 🏦 Información de fondos de inversión
- ⚙️ Sistema de configuración avanzado

## Características

- **Backend**: Flask con arquitectura modular
- **Frontend**: Interfaz web moderna con Bootstrap
- **APIs REST**: Endpoints organizados y documentados
- **Configuración**: Sistema de configuración via formularios web
- **Paginación**: Manejo eficiente de grandes volúmenes de datos
- **Filtros**: Sistema de filtrado inteligente (ej: "Mejor Fondo")

## Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/ctorres05/ProgramaCopilot.git
   cd ProgramaCopilot
   ```

2. Crea un entorno virtual:
   ```bash
   python -m venv .venv
   .\.venv\Scripts\activate  # En Windows
   # source .venv/bin/activate  # En Linux/Mac
   ```

3. Instala las dependencias:
   ```bash
   pip install -r requirements.txt
   ```

4. Ejecuta la aplicación:
   ```bash
   python run.py
   ```

5. Levanta el servidor web:
   ```bash
   cd web
   python -m http.server 8000
   ```

6. Abre tu navegador:
   - **Frontend**: [http://localhost:8000](http://localhost:8000)
   - **Backend (APIs)**: [http://localhost:5000/swagger](http://localhost:5000/swagger)

## Estructura del Proyecto

```
ProgramaCopilot/
├── app/
│   ├── api/               # Rutas y configuración de la API
│   ├── controllers/       # Controladores de la lógica de negocio
│   ├── main/              # Configuración principal de la app
│   └── services/          # Servicios auxiliares
├── web/                   # Archivos del frontend
│   ├── css/               # Estilos CSS
│   ├── js/                # Scripts JavaScript
│   └── html/              # Páginas HTML
├── config.json            # Archivo de configuración
├── requirements.txt       # Dependencias del proyecto
└── README.md              # Documentación del proyecto
```

## Uso rápido

1. Instala las dependencias:
   ```bash
   pip install flask requests
   ```
2. Ejecuta el servidor:
   ```bash
   python app.py
   ```
3. Accede al endpoint en tu navegador o usando curl:
   ```bash
   http://localhost:5000/obtener-datos
   ```

## Personalización

Edita la URL de origen en `app.py` según tus necesidades.
