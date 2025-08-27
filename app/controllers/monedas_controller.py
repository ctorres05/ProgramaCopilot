from flask_restx import Resource, Namespace
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time
from app.core.logging import logger
from app.services.selenium_service import setup_chrome_driver
from app.core.cache import cache_result
from app.config.config_loader import load_config

config = load_config()
monedas_url = config["scraping"]["urls"]["monedas"]

class ObtenerCotizacionDolar(Resource):
    @cache_result()
    def get(self):
        """Obtiene los registros de la tabla de monedas usando Selenium"""
        driver = None
        try:
            logger.info("Iniciando proceso de obtención de cotizaciones", extra={
                "data": {"url": config["scraping"]["urls"]["monedas"], "proceso": "inicio"}
            })

            driver = setup_chrome_driver()
            
            logger.info("Navegando a la URL", extra={"data": {"url": config["scraping"]["urls"]["monedas"]}})
            driver.get(config["scraping"]["urls"]["monedas"])
            time.sleep(config["scraping"]["wait_time"])

            wait = WebDriverWait(driver, config["scraping"]["timeout"])
            logger.info("Buscando tabla de cotizaciones")
            
            table = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "table.table.table-striped")))
            logger.info("Tabla encontrada")

            logger.info("HTML de la tabla", extra={
                "data": {"table_html": table.get_attribute("outerHTML")}
            })

            rows = table.find_elements(By.CSS_SELECTOR, "tbody tr")
            logger.info(f"Filas encontradas: {len(rows)}")

            data = []
            for index, row in enumerate(rows):
                try:
                    cols = row.find_elements(By.TAG_NAME, "td")
                    logger.info("Datos crudos de columnas", extra={
                        "data": {
                            "fila": index + 1,
                            "columnas": [col.text for col in cols]
                        }
                    })
                    
                    if len(cols) >= 5:
                        datos = {
                            "moneda": cols[0].text.strip(),
                            "compra": cols[1].text.strip(),
                            "venta": cols[2].text.strip(),
                            "fecha_hora": cols[3].text.strip(),
                            "variacion": cols[4].text.strip()
                        }
                        
                        logger.info("Datos extraídos de fila", extra={
                            "data": {
                                "fila": index + 1,
                                "datos": datos
                            }
                        })

                        if datos["moneda"] and datos["moneda"].lower() != "moneda":
                            data.append(datos)
                            if len(data) >= config["limits"]["max_dolar_records"]:
                                break
                            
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
            return {"monedas": data}, 200
            
        except Exception as e:
            logger.error("Error general en el proceso", extra={
                "data": {"error": str(e)}
            })
            return {"error": str(e)}, 500
        finally:
            if driver:
                logger.info("Cerrando WebDriver")
                driver.quit()
