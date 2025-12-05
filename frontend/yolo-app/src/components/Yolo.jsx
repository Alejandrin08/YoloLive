import React, { useRef, useState, useEffect } from "react";
import { Video, VideoOff, Activity, Camera } from "lucide-react";

const WIDTH = 640;
const HEIGHT = 480;

const Yolo = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const ws = useRef(null);
  
  const isProcessing = useRef(false);

  const [selectedModel, setSelectedModel] = useState("modelo_base");
  const [isStreaming, setIsStreaming] = useState(false);
  const [serverMessage, setServerMessage] = useState("");

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8000/ws");

    ws.current.onopen = () => {
      console.log("Conectado al servidor WebSocket");
      setServerMessage("Conectado al servidor");
      setTimeout(() => setServerMessage(""), 2000);
    };

    ws.current.onmessage = (event) => {
      isProcessing.current = false;

      const response = JSON.parse(event.data);

      if (response.type === "result") {
        drawDetections(response.data);
      } else if (response.type === "info" || response.type === "error") {
        setServerMessage(response.message);
        setTimeout(() => setServerMessage(""), 3000);
      }
    };

    ws.current.onerror = (error) => {
      console.error("Error WS:", error);
      setServerMessage("Error de conexión");
      isProcessing.current = false; 
    };

    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  useEffect(() => {
    if (!isStreaming && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        isProcessing.current = false; 
    }
  }, [isStreaming]);

  useEffect(() => {
    if (!isStreaming) return;

    const intervalId = setInterval(() => {
      if (ws.current?.readyState === WebSocket.OPEN && 
          videoRef.current && 
          !isProcessing.current) {
        
        isProcessing.current = true;

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = WIDTH;
        tempCanvas.height = HEIGHT;
        const ctx = tempCanvas.getContext('2d');
        
        ctx.drawImage(videoRef.current, 0, 0, WIDTH, HEIGHT);
        
        tempCanvas.toBlob((blob) => {
          if (blob) {
             ws.current.send(blob);
          } else {
             isProcessing.current = false; 
          }
        }, 'image/jpeg', 0.5); 
      }
    }, 30);

    return () => clearInterval(intervalId);
  }, [isStreaming]);

  const drawDetections = (detections) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    
    ctx.font = "16px sans-serif";
    ctx.lineWidth = 2;

    detections.forEach(det => {
      const [x1, y1, x2, y2] = det.bbox;
      const color = '#00FF00'; 

      ctx.strokeStyle = color;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

      const text = `${det.label} ${Math.round(det.conf*100)}%`;
      const textWidth = ctx.measureText(text).width;
      
      ctx.fillStyle = color;
      ctx.fillRect(x1, y1 - 20, textWidth + 10, 20);
      
      ctx.fillStyle = '#000000';
      ctx.fillText(text, x1, y1 - 5);
    });
  };

  const handleModelChange = (e) => {
    const newModel = e.target.value;
    setSelectedModel(newModel);
    
    if (ws.current?.readyState === WebSocket.OPEN) {
      setServerMessage(`Cambiando a ${newModel}...`);
      ws.current.send(JSON.stringify({
        action: "change_model",
        model_id: newModel
      }));
    } else {
        setServerMessage("Error: Servidor desconectado");
    }
  };

  const toggleCamera = async () => {
    if (isStreaming) {
      const stream = videoRef.current?.srcObject;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      videoRef.current.srcObject = null;
      setIsStreaming(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: WIDTH, height: HEIGHT } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsStreaming(true);
        setServerMessage("");
      } catch (err) {
        console.error("Error accessing camera:", err);
        setServerMessage("Error al acceder a la cámara.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6">
      <div 
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{ background: "radial-gradient(circle at center, #22c55e 0%, transparent 70%)" }}
      />
      
      <div className="relative z-10 w-full max-w-3xl animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">Sistema de detección con Yolo</h1>
          </div>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-4 mb-6 bg-gray-800 p-3 rounded-xl border border-gray-700 shadow-xl">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-gray-400" />
            <select
              value={selectedModel}
              onChange={handleModelChange}
              className="bg-gray-700 text-white px-4 py-2.5 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all cursor-pointer"
            >
              <option value="modelo_base">Modelo Base (Yolo11)</option>
              <option value="modelo_polipos">Modelo Pólipos</option>
              <option value="modelo_kvasir">Modelo Kvasir</option>
            </select>
          </div>
          <div className="w-px h-8 bg-gray-600 hidden sm:block" />
          <button
            onClick={toggleCamera}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-300 shadow-lg ${
              isStreaming ? "bg-red-500 hover:bg-red-600 text-white" : "bg-green-500 hover:bg-green-600 text-gray-900"
            }`}
          >
            {isStreaming ? (<><VideoOff className="w-5 h-5" /> Apagar Cámara</>) : (<><Video className="w-5 h-5" /> Iniciar Cámara</>)}
          </button>
        </div>

        <div className="h-8 mb-4 flex justify-center items-center">
            {serverMessage && (<p className="text-blue-400 font-medium animate-pulse bg-blue-900/30 px-3 py-1 rounded-full text-sm">{serverMessage}</p>)}
        </div>

        <div className="relative mx-auto rounded-lg overflow-hidden border-4 border-gray-700 bg-black shadow-2xl" style={{ width: WIDTH, height: HEIGHT }}>
          <video ref={videoRef} autoPlay playsInline muted width={WIDTH} height={HEIGHT} className="absolute inset-0 z-0 object-cover" />
          <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className={`absolute inset-0 z-10 ${!isStreaming ? 'hidden' : ''}`} />
          {!isStreaming && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-800/90 backdrop-blur-sm">
              <div className="text-center">
                <VideoOff className="w-16 h-16 text-gray-500 mx-auto mb-4 opacity-50" />
                <p className="text-gray-400 font-medium text-lg">Cámara Apagada</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Yolo;