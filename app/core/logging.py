import logging
import json
from datetime import datetime
import os
from logging.handlers import TimedRotatingFileHandler

class JsonFormatter(logging.Formatter):
    def format(self, record):
        log_obj = {
            "timestamp": datetime.now().isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
            "function": record.funcName,
            "line": record.lineno,
            "module": record.module
        }
        if hasattr(record, "data"):
            log_obj["data"] = record.data
        return json.dumps(log_obj)

# Configurar el logger
logger = logging.getLogger("IOLScraper")

def setup_logging(config):
    """Configura el sistema de logging con los parámetros del config"""
    
    # Niveles disponibles
    level_map = {
        "DEBUG": logging.DEBUG,
        "INFO": logging.INFO,
        "WARNING": logging.WARNING,
        "ERROR": logging.ERROR,
        "CRITICAL": logging.CRITICAL
    }

    # Obtener nivel de log de la configuración
    log_level = config["logging"]["level"]
    logger.setLevel(level_map.get(log_level, logging.INFO))

    # Handler para consola con formato JSON
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(JsonFormatter())
    logger.addHandler(console_handler)

    # Asegurar que existe el directorio de logs
    logs_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "logs")
    os.makedirs(logs_dir, exist_ok=True)

    # Handler para archivo con rotación diaria
    log_file_path = os.path.join(logs_dir, config["logging"]["file_path"])
    file_handler = TimedRotatingFileHandler(
        filename=datetime.now().strftime(log_file_path),
        when=config["logging"]["rotation"]["when"],
        interval=config["logging"]["rotation"]["interval"],
        backupCount=config["logging"]["rotation"]["backupCount"],
        encoding="utf-8"
    )
    file_handler.setFormatter(JsonFormatter())
    logger.addHandler(file_handler)

    return logger
