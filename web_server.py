from http.server import HTTPServer, SimpleHTTPRequestHandler
import os

def run(port=8000):
    # Cambiar al directorio web
    os.chdir('web')
    
    # Crear y configurar el servidor
    server_address = ('', port)
    httpd = HTTPServer(server_address, SimpleHTTPRequestHandler)
    
    print(f'Servidor web iniciado en http://localhost:{port}')
    httpd.serve_forever()

if __name__ == '__main__':
    run()
