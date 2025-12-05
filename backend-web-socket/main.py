import cv2
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from ultralytics import YOLO
import json

app = FastAPI()

MODELS_CONFIG = {
    "modelo_base": "points/yolo11n.pt",  
    "modelo_polipos": "points/yolo11n.pt", 
    "modelo_kvasir": "points/yolo11n.pt"   
}

current_model_name = "modelo_base"
active_model = YOLO(MODELS_CONFIG[current_model_name])

print(f"Modelo inicial cargado: {current_model_name}")

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    global active_model, current_model_name 
    
    print("Cliente conectado")
    
    try:
        while True:
            message = await websocket.receive()

            if "text" in message:
                data = json.loads(message["text"])
                if data.get("action") == "change_model":
                    new_model_id = data.get("model_id")
                    if new_model_id in MODELS_CONFIG:
                        print(f"Cambiando a modelo: {new_model_id}...")
                        active_model = YOLO(MODELS_CONFIG[new_model_id])
                        current_model_name = new_model_id
                        await websocket.send_json({"type": "info", "message": f"Modelo cambiado a {new_model_id}"})
                    else:
                         await websocket.send_json({"type": "error", "message": "Modelo no encontrado"})

            elif "bytes" in message:
                nparr = np.frombuffer(message["bytes"], np.uint8)
                img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                results = active_model(img, conf=0.5, verbose=False)

                detections = []
                for result in results:
                    for box in result.boxes:
                        x1, y1, x2, y2 = box.xyxy[0].tolist()
                        label = active_model.names[int(box.cls[0])]
                        conf = float(box.conf[0])
                        
                        detections.append({
                            "bbox": [x1, y1, x2, y2],
                            "label": label,
                            "conf": conf
                        })

                await websocket.send_json({"type": "result", "data": detections})

    except WebSocketDisconnect:
        print("Cliente desconectado")
    except Exception as e:
        print(f"Error: {e}")