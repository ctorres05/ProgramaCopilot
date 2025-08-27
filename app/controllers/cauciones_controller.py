from flask_restx import Resource
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time
from app.core.logging import logger
from app.services.selenium_service import setup_chrome_driver
from app.core.cache import cache_result
from app.config.config_loader import config
from app.services.email_service import enviar_alerta_email

class ObtenerCotizacionCaucion(Resource):
    @cache_result()
    def get(self):
        """Obtiene los registros de la tabla de cauciones usando Selenium"""
        driver = None
        try:
            caucion_url = config["scraping"]["urls"]["cauciones"]
            logger.info("Iniciando proceso de obtención de cauciones", extra={
                "data": {"url": caucion_url, "proceso": "inicio"}
            })

            driver = setup_chrome_driver()
            
            logger.info("Navegando a la URL", extra={"data": {"url": caucion_url}})
            driver.get(caucion_url)
            time.sleep(config["scraping"]["wait_time"])

            wait = WebDriverWait(driver, config["scraping"]["timeout"])
            logger.info("Buscando tabla de cauciones")
            
            table = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "table.table")))
            logger.info("Tabla encontrada")

            rows = table.find_elements(By.CSS_SELECTOR, "tbody tr")
            logger.info(f"Filas encontradas: {len(rows)}")

            data = []
            for index, row in enumerate(rows):
                try:
                    cols = row.find_elements(By.TAG_NAME, "td")
                    if len(cols) >= 6:
                        datos = {
                            "plazo": cols[0].text.strip(),
                            "cantidad_operaciones": cols[1].text.strip(),
                            "monto": cols[2].text.strip(),
                            "tasa_nominal_anual": cols[3].text.strip(),
                            "ultimo_cierre": cols[4].text.strip(),
                            "tasa_tomadora": cols[5].text.strip()
                        }
                        
                        if datos["plazo"] and datos["plazo"].lower() != "plazo":
                            data.append(datos)
                            
                except Exception as e:
                    logger.error(f"Error procesando fila {index + 1}", extra={
                        "data": {"error": str(e)}
                    })

            if not data:
                logger.warning("No se encontraron datos en la tabla")
                return {"error": "No se encontraron datos en la tabla"}, 404
                
            logger.info("Proceso completado exitosamente", extra={
                "data": {"registros_encontrados": len(data)}
            })
            # Forzar estructura de respuesta específica para cauciones
            response = {
                "cauciones": data,
                "from_cache": False  # El decorador lo cambiará a True si viene del caché
            }
            return response, 200
            
        except Exception as e:
            logger.error("Error general en el proceso", extra={
                "data": {"error": str(e)}
            })
            return {"error": str(e)}, 500
        finally:
            if driver:
                logger.info("Cerrando WebDriver")
                driver.quit()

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
