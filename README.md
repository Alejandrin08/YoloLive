# YoloLive

Un sistema de Visión por Computadora en tiempo real que permite la detección de objetos utilizando modelos **YOLO**.

El proyecto utiliza una arquitectura de **WebSockets** para transmitir video de baja latencia entre el cliente y el servidor, permitiendo cambiar dinámicamente entre diferentes modelos de inteligencia artificial sin detener la aplicación.

![Python](https://img.shields.io/badge/Python-3.10-blue)
![React](https://img.shields.io/badge/React-Vite-61DAFB)
![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED)

## Características Principales

* **Detección en Tiempo Real:** Uso de WebSockets para transmisión bidireccional eficiente.
* **Multi-Modelo:** Capacidad para cambiar entre diferentes pesos de YOLO (`.pt`) en caliente desde la interfaz (ej. Modelo Base, Pólipos, Kvasir).
* **Dockerizado:** Despliegue sencillo con un solo comando gracias a Docker Compose.

## Tecnologías

* **Backend:** Python, Uvicorn, OpenCV, Ultralytics YOLOv8.
* **Frontend:** React, Vite, TailwindCSS.

## Requisitos Previos
Lo único que necesitas tener instalado en tu computadora es:

* Docker Desktop
* Git (para clonar el repositorio).

## Instalación y Ejecución
### 1. Clonar el repositorio

```
git clone https://github.com/Alejandrin08/YoloLive.git
```

### 2. Construir y levantar los contenedores

Ejecuta el siguiente comando en la raíz del proyecto:

```
docker-compose up --build
```

La primera vez puede tardar varios minutos mientras Docker descarga las imágenes base y las dependencias.

### 3. Acceder a la aplicación

Cuando la terminal indique que los servicios están activos, abre en tu navegador:
```
http://localhost
```

# Gestión de Modelos
El sistema busca los modelos entrenados en la carpeta backend-web-socket/points/. 

Coloca tus archivos .pt en la carpeta backend-web-socket/points/.

Asegúrate de registrar el nombre del archivo en el diccionario MODELS_CONFIG dentro de main.py si quieres que aparezca en el menú desplegable.
