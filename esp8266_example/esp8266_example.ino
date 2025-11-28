/*
 * Ejemplo de código para ESP8266
 * Envía datos de temperatura y humedad del suelo a la webapp
 * 
 * IMPORTANTE: Ajusta los valores según tu sensor específico
 * Este es un ejemplo genérico que debes adaptar a tu hardware
 */

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <ArduinoJson.h>

// ===== CONFIGURACIÓN WIFI =====
const char* ssid = "TU_NOMBRE_WIFI";
const char* password = "TU_PASSWORD_WIFI";

// ===== CONFIGURACIÓN SERVIDOR =====
// Reemplaza con la IP de tu computadora donde corre el servidor
// En Windows: ipconfig en CMD
// En Mac/Linux: ifconfig
const char* serverURL = "http://192.168.1.100:3000/api/data";

// ===== CONFIGURACIÓN SENSORES =====
// Ajusta estos pines según tu conexión
// Para sensor DHT22/DHT11:
// #include <DHT.h>
// #define DHTPIN D4
// #define DHTTYPE DHT22
// DHT dht(DHTPIN, DHTTYPE);

// Para sensor de humedad del suelo (analógico):
const int SOIL_MOISTURE_PIN = A0;  // Pin analógico para humedad del suelo
const int TEMP_PIN = A1;           // Pin analógico para temperatura (si usas sensor analógico)

// Variables
unsigned long lastTime = 0;
unsigned long timerDelay = 5000;  // Enviar datos cada 5 segundos

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  // Inicializar sensores
  pinMode(SOIL_MOISTURE_PIN, INPUT);
  // dht.begin();  // Si usas DHT
  
  // Conectar a WiFi
  Serial.println();
  Serial.print("Conectando a ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println();
  Serial.println("WiFi conectado!");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
  Serial.print("Conectando a servidor: ");
  Serial.println(serverURL);
}

void loop() {
  if ((millis() - lastTime) > timerDelay) {
    // Verificar conexión WiFi
    if (WiFi.status() == WL_CONNECTED) {
      // Leer sensores
      float temperatura = leerTemperatura();
      float humedad = leerHumedad();
      
      // Mostrar en Serial Monitor
      Serial.print("Temperatura: ");
      Serial.print(temperatura);
      Serial.print(" °C, Humedad: ");
      Serial.print(humedad);
      Serial.println(" %");
      
      // Enviar datos al servidor
      enviarDatos(temperatura, humedad);
    } else {
      Serial.println("WiFi desconectado. Intentando reconectar...");
      WiFi.begin(ssid, password);
    }
    
    lastTime = millis();
  }
}

float leerTemperatura() {
  // EJEMPLO 1: Si usas sensor DHT22/DHT11
  // return dht.readTemperature();
  
  // EJEMPLO 2: Si usas sensor analógico de temperatura
  // int lectura = analogRead(TEMP_PIN);
  // float voltaje = lectura * (3.3 / 1024.0);
  // float temperatura = (voltaje - 0.5) * 100;  // Ajusta según tu sensor
  // return temperatura;
  
  // EJEMPLO 3: Valor simulado para pruebas (eliminar en producción)
  return 22.5 + random(-20, 20) / 10.0;  // Simula temperatura entre 20-25°C
}

float leerHumedad() {
  // EJEMPLO 1: Si usas sensor de humedad del suelo analógico
  int lectura = analogRead(SOIL_MOISTURE_PIN);
  // Convertir lectura analógica a porcentaje (ajusta según tu sensor)
  // La mayoría de sensores de humedad del suelo dan valores entre 0-1024
  // 0 = muy seco, 1024 = muy húmedo
  float humedad = map(lectura, 0, 1024, 0, 100);
  return humedad;
  
  // EJEMPLO 2: Valor simulado para pruebas (eliminar en producción)
  // return 50.0 + random(-20, 20);  // Simula humedad entre 30-70%
}

void enviarDatos(float temperatura, float humedad) {
  WiFiClient client;
  HTTPClient http;
  
  http.begin(client, serverURL);
  http.addHeader("Content-Type", "application/json");
  
  // Crear JSON
  StaticJsonDocument<200> doc;
  doc["temperatura"] = temperatura;
  doc["humedad"] = humedad;
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  Serial.print("Enviando JSON: ");
  Serial.println(jsonString);
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    Serial.print("Respuesta del servidor: ");
    Serial.println(httpResponseCode);
    String response = http.getString();
    Serial.println(response);
  } else {
    Serial.print("Error al enviar: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}

/*
 * NOTAS IMPORTANTES:
 * 
 * 1. INSTALAR LIBRERÍAS NECESARIAS:
 *    - ESP8266WiFi (viene con el ESP8266 Board Manager)
 *    - ESP8266HTTPClient (viene con el ESP8266 Board Manager)
 *    - ArduinoJson (instalar desde Library Manager)
 *    - DHT sensor library (si usas sensor DHT)
 * 
 * 2. CONFIGURAR ARDUINO IDE:
 *    - File > Preferences > Additional Boards Manager URLs
 *    - Agregar: http://arduino.esp8266.com/stable/package_esp8266com_index.json
 *    - Tools > Board > Boards Manager > Buscar "ESP8266" e instalar
 *    - Tools > Board > Seleccionar tu placa ESP8266
 * 
 * 3. AJUSTAR VALORES:
 *    - Reemplaza TU_NOMBRE_WIFI y TU_PASSWORD_WIFI
 *    - Reemplaza la IP en serverURL con la IP de tu computadora
 *    - Ajusta los pines según tu conexión física
 *    - Ajusta las funciones leerTemperatura() y leerHumedad() según tu sensor
 * 
 * 4. OBTENER IP DE TU COMPUTADORA:
 *    - Windows: Abre CMD y escribe "ipconfig", busca "IPv4 Address"
 *    - Mac/Linux: Abre Terminal y escribe "ifconfig" o "ip addr"
 * 
 * 5. PRUEBAS:
 *    - Primero prueba con valores simulados
 *    - Verifica que el servidor esté corriendo
 *    - Revisa el Serial Monitor para ver los mensajes
 */

