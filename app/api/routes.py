from flask_restx import Api
from flask import redirect

def setup_routes(app):
    """Configura todas las rutas de la API"""
    api = Api(app, 
             version="1.0", 
             title="API de Cotizaciones",
             description="API que obtiene datos de cotizaciones y los retorna en JSON",
             doc='/swagger',  # URL para la documentación Swagger
             prefix='/api')
    
    # Crear ruta principal que redirija a Swagger
    @app.route('/')
    def index():
        return redirect('/swagger')
    
    # Crear namespace
    ns = api.namespace("", description="Operaciones principales")
    
    # Importar controladores
    from app.controllers.monedas_controller import ObtenerCotizacionDolar
    from app.controllers.cauciones_controller import ObtenerCotizacionCaucion, AvisoMailCaucion
    from app.controllers.fondos_controller import ObtenerCotizacionFondo
    from app.controllers.config_controller import ObtenerConfiguracion, ActualizarConfiguracion
    
    # Registrar rutas
    ns.add_resource(ObtenerCotizacionDolar, "/ObtenerCotizacionDolar")
    ns.add_resource(ObtenerCotizacionCaucion, "/ObtenerCotizacionCaucion")
    ns.add_resource(ObtenerCotizacionFondo, "/ObtenerCotizacionFondo")
    ns.add_resource(AvisoMailCaucion, "/AvisoMailCaucion")
    ns.add_resource(ObtenerConfiguracion, "/ObtenerConfiguracion")
    ns.add_resource(ActualizarConfiguracion, "/ActualizarConfiguracion")
    
    return api
