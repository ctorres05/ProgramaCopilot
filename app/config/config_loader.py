import os
import json
from app.core.logging import logger

def load_config():
    """Carga la configuración desde el archivo config.json"""
    config_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "config.json")
    try:
        with open(config_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        logger.warning(f"Archivo de configuración no encontrado en {config_path}, usando valores por defecto")
        return {
            "logging": {
                "level": "INFO",
                "file_path": "iol_scraper_%Y-%m-%d.log",
                "rotation": {
                    "when": "midnight",
                    "interval": 1,
                    "backupCount": 30
                }
            },
            "server": {
                "host": "localhost",
                "port": 5000,
                "debug": True
            },
            "scraping": {
                "urls": {
                    "monedas": "https://example.com/monedas",
                    "cauciones": "https://example.com/cauciones",
                    "fondos": "https://example.com/fondos"
                },
                "wait_time": 2,
                "timeout": 10
            }
        }

# Cargar la configuración cuando se importa el módulo
config = load_config()
