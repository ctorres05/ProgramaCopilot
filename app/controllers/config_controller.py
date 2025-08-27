from flask_restx import Resource
from flask import request, jsonify
import json
import os
from app.core.logging import logger

class ObtenerConfiguracion(Resource):
    def get(self):
        """Obtiene la configuración actual del archivo JSON"""
        try:
            config_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'config.json')
            
            with open(config_path, 'r', encoding='utf-8') as file:
                config_data = json.load(file)
            
            logger.info("Configuración obtenida exitosamente")
            return {"configuracion": config_data}, 200
            
        except FileNotFoundError:
            logger.error("Archivo de configuración no encontrado")
            return {"error": "Archivo de configuración no encontrado"}, 404
        except json.JSONDecodeError:
            logger.error("Error al decodificar JSON de configuración")
            return {"error": "Error en el formato del archivo de configuración"}, 400
        except Exception as e:
            logger.error(f"Error al obtener configuración: {str(e)}")
            return {"error": str(e)}, 500

class ActualizarConfiguracion(Resource):
    def post(self):
        """Actualiza la configuración en el archivo JSON"""
        try:
            data = request.get_json()
            
            if not data:
                return {"error": "Datos de configuración no proporcionados"}, 400
            
            # Aceptar tanto el formato nuevo (directo) como el anterior (con wrapper 'configuracion')
            if 'configuracion' in data:
                # Formato anterior: {'configuracion': {...}}
                config_data = data['configuracion']
            else:
                # Formato nuevo: {...} directo
                config_data = data
            
            config_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'config.json')
            
            # Validar que el JSON sea válido
            try:
                json.dumps(config_data)
            except (TypeError, ValueError) as e:
                return {"error": "Formato JSON inválido"}, 400
            
            # Crear backup del archivo actual
            backup_path = config_path + '.backup'
            if os.path.exists(config_path):
                with open(config_path, 'r', encoding='utf-8') as original:
                    with open(backup_path, 'w', encoding='utf-8') as backup:
                        backup.write(original.read())
            
            # Escribir nueva configuración
            with open(config_path, 'w', encoding='utf-8') as file:
                json.dump(config_data, file, indent=4, ensure_ascii=False)
            
            logger.info("Configuración actualizada exitosamente")
            return {"mensaje": "Configuración actualizada exitosamente"}, 200
            
        except Exception as e:
            logger.error(f"Error al actualizar configuración: {str(e)}")
            return {"error": str(e)}, 500
