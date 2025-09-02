from flask_restx import Resource
from app.core.logging import logger
from app.controllers.cauciones_controller import ObtenerCotizacionCaucion
from app.core.email_sender import enviar_alerta_email
from app.config.config_loader import load_config

config = load_config()

class AvisoMailCaucion(Resource):
    def get(self):
        """Verifica las cauciones y envía un email si la tasa tomadora supera el umbral"""
        try:
            # Obtener las cauciones usando el controlador existente
            cotizador = ObtenerCotizacionCaucion()
            resultado = cotizador.get()
            
            is_from_cache = False
            if isinstance(resultado, tuple):
                cauciones = resultado[0].get("cauciones", [])
                is_from_cache = resultado[0].get("from_cache", False)
            else:
                cauciones = resultado.get("cauciones", [])
                is_from_cache = resultado.get("from_cache", False)

            # Filtrar cauciones que superan el umbral
            umbral = config["limits"]["caucion_alert_threshold"]
            logger.debug(f"Valor de caucion_alert_threshold cargado desde config: {umbral}")
            
            cauciones_alertar = []
            
            for caucion in cauciones:
                try:
                    tasa_tomadora = float(caucion["tasa_tomadora"].replace("%", "").replace(",", "."))
                    if tasa_tomadora > umbral:
                        cauciones_alertar.append(caucion)
                except (ValueError, TypeError) as e:
                    logger.warning(f"Error al procesar tasa tomadora", extra={
                        "data": {
                            "caucion": caucion,
                            "error": str(e)
                        }
                    })

            if cauciones_alertar:
                logger.info("Se encontraron cauciones que superan el umbral", extra={
                    "data": {
                        "umbral": umbral,
                        "cantidad": len(cauciones_alertar)
                    }
                })
                enviar_alerta_email(cauciones_alertar)

                # Preparar los detalles de las cauciones para la respuesta
                detalles_cauciones = [{
                    "plazo": caucion["plazo"],
                    "tasa_tomadora": caucion["tasa_tomadora"],
                    "monto": caucion["monto"]
                } for caucion in cauciones_alertar]

                return {
                    "message": "Alerta enviada correctamente",
                    "email": {
                        "destinatarios": config["email"]["alert_recipients"],
                        "asunto": "Alerta de Tasa Tomadora en Cauciones",
                        "umbral_configurado": umbral
                    },
                    "cauciones_alertadas": len(cauciones_alertar),
                    "detalles": detalles_cauciones,
                    "from_cache": is_from_cache
                }, 200
            else:
                return {
                    "message": "No se encontraron cauciones que superen el umbral",
                    "umbral": umbral,
                    "from_cache": is_from_cache
                }, 200

        except Exception as e:
            logger.error("Error en el proceso de verificación de cauciones", extra={
                "data": {"error": str(e)}
            })
            return {"error": str(e)}, 500
