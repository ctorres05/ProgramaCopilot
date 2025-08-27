from flask_restx import Resource
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time
from app.core.logging import logger
from app.services.selenium_service import setup_chrome_driver
from app.core.cache import cache_result
from app.config.config_loader import load_config

config = load_config()

class ObtenerCotizacionFondo(Resource):
    @cache_result()
    def get(self):
        """Obtiene los registros de la tabla de fondos usando Selenium"""
        driver = None
        try:
            logger.info("Iniciando proceso de obtención de fondos", extra={
                "data": {"url": config["scraping"]["urls"]["fondos"], "proceso": "inicio"}
            })

            driver = setup_chrome_driver()
            
            logger.info("Navegando a la URL", extra={"data": {"url": config["scraping"]["urls"]["fondos"]}})
            driver.get(config["scraping"]["urls"]["fondos"])
            time.sleep(config["scraping"]["wait_time"])

            wait = WebDriverWait(driver, config["scraping"]["timeout"])
            logger.info("Buscando tabla de fondos")
            
            table = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "table.table")))
            logger.info("Tabla encontrada")

            rows = table.find_elements(By.CSS_SELECTOR, "tbody tr")
            logger.info(f"Filas encontradas: {len(rows)}")

            data = []
            for index, row in enumerate(rows):
                try:
                    cols = row.find_elements(By.TAG_NAME, "td")
                    if len(cols) >= 7:
                        datos = {
                            "fondo": cols[0].text.strip(),
                            "moneda": cols[1].text.strip(),
                            "calificacion": cols[2].text.strip(),
                            "valor_cuotaparte": cols[3].text.strip(),
                            "variacion_diaria": cols[4].text.strip(),
                            "variacion_anual": cols[5].text.strip(),
                            "patrimonio_neto": cols[6].text.strip()
                        }
                        
                        logger.info("Datos extraídos de fila", extra={
                            "data": {
                                "fila": index + 1,
                                "datos": datos
                            }
                        })

                        if datos["fondo"] and datos["fondo"].lower() != "fondo":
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
            return {"fondos": data}, 200
            
        except Exception as e:
            logger.error("Error general en el proceso", extra={
                "data": {"error": str(e)}
            })
            return {"error": str(e)}, 500
        finally:
            if driver:
                logger.info("Cerrando WebDriver")
                driver.quit()
