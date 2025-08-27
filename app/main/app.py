from flask import Flask
from flask_cors import CORS
from datetime import datetime
import os
import json
import logging
import sys
from logging.handlers import TimedRotatingFileHandler

def load_config():
    """Carga la configuración desde el archivo config.json"""
    print("Cargando configuración...")
    config_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "config.json")
    print(f"Buscando archivo de configuración en: {config_path}")
    try:
        with open(config_path, 'r', encoding='utf-8') as f:
            config = json.load(f)
            print("Configuración cargada exitosamente")
            return config
    except FileNotFoundError:
        print("Archivo de configuración no encontrado, usando valores por defecto")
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
    except Exception as e:
        print(f"Error al cargar la configuración: {str(e)}")
        sys.exit(1)

def setup_logging(config):
    """Configura el sistema de logging"""
    print("Configurando sistema de logging...")
    logger = logging.getLogger("IOLScraper")
    level_map = {
        "DEBUG": logging.DEBUG,
        "INFO": logging.INFO,
        "WARNING": logging.WARNING,
        "ERROR": logging.ERROR,
        "CRITICAL": logging.CRITICAL
    }
    logger.setLevel(level_map.get(config["logging"]["level"], logging.INFO))
    
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    # Handler para consola
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)
    
    # Handler para archivo
    logs_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "Logs")
    os.makedirs(logs_dir, exist_ok=True)
    log_file_path = os.path.join(logs_dir, config["logging"]["file_path"])
    file_handler = TimedRotatingFileHandler(
        filename=datetime.now().strftime(log_file_path),
        when=config["logging"]["rotation"]["when"],
        interval=config["logging"]["rotation"]["interval"],
        backupCount=config["logging"]["rotation"]["backupCount"],
        encoding="utf-8"
    )
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)
    print("Sistema de logging configurado")
    return logger

def create_app():
    """Crea y configura la aplicación Flask"""
    print("\n=== Iniciando creación de la aplicación ===")
    
    # Cargar configuración
    config = load_config()
    
    # Configurar logging
    logger = setup_logging(config)
    
    print("Creando aplicación Flask...")
    app = Flask(__name__)
    
    # Configurar CORS para todas las rutas
    CORS(app)
    
    # Configurar soporte para CORS en Swagger UI
    @app.after_request
    def after_request(response):
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
        return response
    
    print("Configurando rutas de la API...")
    # Configurar las rutas de la API
    from app.api.routes import setup_routes
    api = setup_routes(app)
    
    print("=== Aplicación creada exitosamente ===\n")
    return app, config
