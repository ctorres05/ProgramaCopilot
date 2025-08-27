import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.logging import logger
from app.config.config_loader import load_config

config = load_config()

def enviar_alerta_email(datos_caucion):
    """Envía un email de alerta cuando la tasa tomadora supera el umbral configurado"""
    try:
        # Crear mensaje
        msg = MIMEMultipart()
        msg['From'] = config["email"]["from_email"]
        msg['To'] = ", ".join(config["email"]["alert_recipients"])
        msg['Subject'] = "Alerta de Tasa Tomadora en Cauciones"

        # Crear el contenido del email
        contenido = "Se han detectado cauciones con tasa tomadora superior al umbral configurado:\n\n"
        for caucion in datos_caucion:
            contenido += f"Plazo: {caucion['plazo']}\n"
            contenido += f"Tasa Tomadora: {caucion['tasa_tomadora']}\n"
            contenido += f"Monto: {caucion['monto']}\n"
            contenido += f"Último Cierre: {caucion['ultimo_cierre']}\n"
            contenido += "-" * 50 + "\n"

        msg.attach(MIMEText(contenido, 'plain'))

        # Configurar servidor SMTP con manejo de contexto y SSL
        context = smtplib.ssl.create_default_context()
        with smtplib.SMTP(config["email"]["smtp_server"], config["email"]["smtp_port"]) as server:
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
            logger.info("Intentando conexión con servidor SMTP", extra={
                "data": {
                    "server": config["email"]["smtp_server"],
                    "port": config["email"]["smtp_port"],
                    "username": config["email"]["smtp_username"]
                }
            })
            server.login(config["email"]["smtp_username"], config["email"]["smtp_password"])
            logger.info("Conexión SMTP exitosa, enviando email")
            server.send_message(msg)
        
        logger.info("Alerta de email enviada exitosamente", extra={
            "data": {
                "recipients": config["email"]["alert_recipients"],
                "num_cauciones": len(datos_caucion)
            }
        })
    except Exception as e:
        logger.error("Error al enviar email de alerta", extra={
            "data": {"error": str(e)}
        })
