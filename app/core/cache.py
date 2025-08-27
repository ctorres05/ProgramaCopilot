from datetime import datetime, timedelta
from functools import wraps
from app.core.logging import logger
from app.config.config_loader import config

# Cache para almacenar resultados
_cache = {}

def cache_result():
    """Decorador para cachear resultados de los endpoints por un tiempo determinado"""
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            # Usamos el nombre de la clase + nombre del método como clave
            cache_key = f"{args[0].__class__.__name__}.{f.__name__}"  # args[0] es self en métodos de clase
            now = datetime.now()
            cache_duration = config.get("limits", {}).get("cache_duration", 60)  # 60 segundos por defecto
            
            # Verificar si tenemos un resultado cacheado y si aún es válido
            if cache_key in _cache:
                cached_result, timestamp = _cache[cache_key]
                if now - timestamp < timedelta(seconds=cache_duration):
                    logger.info(f"Retornando resultado cacheado para {cache_key}", extra={
                        "data": {
                            "cache_age": (now - timestamp).total_seconds(),
                            "cache_duration": cache_duration
                        }
                    })
                    
                    # Si el resultado es una tupla (response, status_code)
                    if isinstance(cached_result, tuple) and len(cached_result) == 2:
                        response, status_code = cached_result
                        if isinstance(response, dict):
                            response = response.copy()
                            response["from_cache"] = True
                        return response, status_code
                    return cached_result
            
            # Si no hay caché o expiró, ejecutar la función
            result = f(*args, **kwargs)
            _cache[cache_key] = (result, now)
            
            logger.info(f"Cacheando nuevo resultado para {cache_key}", extra={
                "data": {"timestamp": now.isoformat()}
            })
            return result
        return wrapper
    return decorator

__all__ = ['cache_result']
