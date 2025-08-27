from app import create_app

if __name__ == "__main__":
    print("\n=== Iniciando servidor ===")
    app, config = create_app()
    print(f"\nServidor iniciando en http://{config['server']['host']}:{config['server']['port']}")
    print(f"Debug: {'activado' if config['server']['debug'] else 'desactivado'}\n")
    app.run(
        host=config["server"]["host"],
        port=config["server"]["port"],
        debug=config["server"]["debug"]
    )
