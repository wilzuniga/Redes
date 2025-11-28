# Monitor de Planta con ESP8266

Aplicación web para monitorear temperatura y humedad del suelo de una planta usando un sensor conectado a una placa ESP8266.

## Características

- Gráficas en tiempo real de temperatura y humedad
- Sistema de consejos inteligente basado en los valores medidos
- Interfaz moderna y amigable con animaciones
- Diseño responsive (funciona en móviles y tablets)
- Actualización automática cada 5 segundos

## Requisitos

- Node.js (versión 14 o superior)
- npm (viene con Node.js)
- ESP8266 con sensor de temperatura y humedad del suelo

## Instalación

1. Instala las dependencias:
```bash
npm install
```

2. Inicia el servidor:
```bash
npm start
```

3. Abre tu navegador en: `http://localhost:3000`

## Configuración del ESP8266

El ESP8266 debe enviar datos POST a: `http://TU_IP:3000/api/data`

### Formato de datos JSON:
```json
{
  "temperatura": 22.5,
  "humedad": 65.0
}
```

### Ejemplo de código para ESP8266 (Arduino IDE):

```cpp
#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>

// Configuración WiFi
const char* ssid = "TU_WIFI";
const char* password = "TU_PASSWORD";

// URL del servidor
const char* serverURL = "http://TU_IP:3000/api/data";

// Pines del sensor (ajusta según tu sensor)
const int tempPin = A0;
const int humPin = A1;

void setup() {
  Serial.begin(115200);
  
  // Conectar a WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("Conectado a WiFi");
}

void loop() {
  // Leer sensores (ajusta según tu sensor específico)
  float temperatura = analogRead(tempPin) * 0.1; // Ejemplo
  float humedad = analogRead(humPin) * 0.1; // Ejemplo
  
  // Enviar datos
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;
    
    http.begin(client, serverURL);
    http.addHeader("Content-Type", "application/json");
    
    String jsonData = "{\"temperatura\":" + String(temperatura) + 
                     ",\"humedad\":" + String(humedad) + "}";
    
    int httpResponseCode = http.POST(jsonData);
    
    if (httpResponseCode > 0) {
      Serial.print("Datos enviados: ");
      Serial.println(httpResponseCode);
    } else {
      Serial.print("Error: ");
      Serial.println(httpResponseCode);
    }
    
    http.end();
  }
  
  delay(5000); // Enviar cada 5 segundos
}
```

## Estructura del Proyecto

```
.
├── server.js          # Servidor Express
├── package.json       # Dependencias
├── public/
│   ├── index.html    # Página principal
│   ├── css/
│   │   └── style.css # Estilos
│   └── js/
│       └── app.js    # Lógica de la aplicación
└── README.md
```

## Endpoints de la API

- `POST /api/data` - Recibe datos del ESP8266
- `GET /api/data` - Obtiene todos los datos históricos
- `GET /api/latest` - Obtiene el último dato registrado

## Sistema de Consejos

La aplicación analiza los valores de temperatura y humedad y proporciona consejos personalizados:

- **Temperatura**: Ideal entre 20-25°C
- **Humedad**: Ideal entre 40-70%

## Desarrollo

Para desarrollo con recarga automática:
```bash
npm run dev
```

## Notas

- Los datos se almacenan en memoria (se pierden al reiniciar el servidor)
- Para producción, considera usar una base de datos (MongoDB, PostgreSQL, etc.)
- Ajusta los rangos de temperatura y humedad según el tipo de planta que estés monitoreando

## Licencia

MIT

