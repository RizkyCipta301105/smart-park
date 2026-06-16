/**
 * Smart Parking System - ESP32 Main Controller (Golang v2.0 Version)
 * Adaptasi untuk Backend Golang (POST JSON)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <map>
#include "mbedtls/aes.h"
#include "mbedtls/base64.h"

// ==================== CONFIGURATION ====================
const char* WIFI_SSID = "Rafif";
const char* WIFI_PASSWORD = "123456789";

// Kriptografi AES-256
const char* AES_KEY = "SmartParkSecretKey12345678901234";
const char* AES_IV = "1234567890123456";

// GANTI DENGAN IP KOMPUTER ANDA!
String API_BASE_URL = "http://10.167.198.91:8080/api/";

// ==================== IR SENSOR PINS ====================
const int NUM_SLOTS = 5;
const int IR_PINS[NUM_SLOTS] = {17, 18, 19, 21, 22};
const int SLOT_IDS[NUM_SLOTS] = {1, 2, 3, 4, 5};
const String SLOT_NAMES[NUM_SLOTS] = {"A1", "A2", "A3", "A4", "A5"};
int irStates[NUM_SLOTS] = {HIGH, HIGH, HIGH, HIGH, HIGH}; // Track previous state
unsigned long lastIRCheck = 0;

// ==================== UART CONFIGURATION ====================
HardwareSerial GateInSerial(1);
HardwareSerial GateOutSerial(2);

std::map<String, int> rfidToSlot;
int slotStatus[NUM_SLOTS];
bool wifiConnected = false;

void setup() {
  Serial.begin(115200);
  delay(500);
  
  Serial.println("\n╔════════════════════════════════════╗");
  Serial.println("║   SMART PARKING - GOLANG API      ║");
  Serial.println("╚════════════════════════════════════╝\n");
  
  for(int i = 0; i < NUM_SLOTS; i++) {
    pinMode(IR_PINS[i], INPUT);
    slotStatus[i] = 0;
  }
  
  GateInSerial.begin(9600, SERIAL_8N1, 27, 26);  // RX=27, TX=26
  GateOutSerial.begin(9600, SERIAL_8N1, 25, 33); // RX=25, TX=33
  
  for(int i = 0; i < NUM_SLOTS; i++) {
    pinMode(IR_PINS[i], INPUT);
  }
  
  connectWiFi();
  
  // Kirim inisialisasi slot kosong ke LCD Gate IN
  updateGateInLCD();
}

void loop() {
  if(WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠ WiFi Disconnected! Reconnecting...");
    WiFi.disconnect();
    WiFi.reconnect();
    delay(5000);
    return;
  }
  
  handleGateEntry(GateInSerial, "GATE IN");
  handleGateExit(GateOutSerial, "GATE OUT");
  
  // Monitor IR Sensors periodically
  if(millis() - lastIRCheck > 1000) {
    monitorIRSensors();
    lastIRCheck = millis();
  }
  
  delay(100);
}

void monitorIRSensors() {
  for(int i=0; i<NUM_SLOTS; i++) {
    int currentState = digitalRead(IR_PINS[i]);
    if(currentState != irStates[i]) {
      irStates[i] = currentState;
      
      // HIGH = Kosong (false), LOW = Terisi (true)
      bool isOccupied = (currentState == LOW);
      
      StaticJsonDocument<200> reqDoc;
      reqDoc["slot_id"] = SLOT_IDS[i];
      reqDoc["status"] = isOccupied;
      
      String payload;
      serializeJson(reqDoc, payload);
      
      String response = makePostRequest("slots/update", payload);
      Serial.printf("Slot %d status updated: %s\n", SLOT_IDS[i], isOccupied ? "Occupied" : "Available");
      
      // Update tulisan slot kosong di LCD gerbang masuk
      updateGateInLCD();
    }
  }
}

void updateGateInLCD() {
  String freeSlots = "";
  for(int i=0; i<NUM_SLOTS; i++) {
    if(irStates[i] == HIGH) { // Kosong
      if(freeSlots.length() > 0) freeSlots += ",";
      freeSlots += SLOT_NAMES[i];
    }
  }
  
  if(freeSlots == "") {
    freeSlots = "FULL";
  }
  
  // Kirim perintah FREE: ke Arduino Gate IN
  GateInSerial.printf("FREE:%s\n", freeSlots.c_str());
}

void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while(WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\n✓ WiFi Connected!");
  wifiConnected = true;
}

// ==================== AES ENCRYPTION ====================
String encryptPayload(String payload) {
  mbedtls_aes_context aes;
  mbedtls_aes_init(&aes);
  mbedtls_aes_setkey_enc(&aes, (const unsigned char*)AES_KEY, 256);
  
  int payloadLen = payload.length();
  int padding = 16 - (payloadLen % 16);
  int paddedLen = payloadLen + padding;
  
  unsigned char* paddedData = (unsigned char*)malloc(paddedLen);
  memcpy(paddedData, payload.c_str(), payloadLen);
  for(int i = 0; i < padding; i++) {
    paddedData[payloadLen + i] = padding;
  }
  
  unsigned char* encryptedData = (unsigned char*)malloc(paddedLen);
  unsigned char iv[16];
  memcpy(iv, AES_IV, 16);
  
  mbedtls_aes_crypt_cbc(&aes, MBEDTLS_AES_ENCRYPT, paddedLen, iv, paddedData, encryptedData);
  
  size_t b64Len;
  mbedtls_base64_encode(NULL, 0, &b64Len, encryptedData, paddedLen);
  unsigned char* b64Data = (unsigned char*)malloc(b64Len);
  mbedtls_base64_encode(b64Data, b64Len, &b64Len, encryptedData, paddedLen);
  
  String result = String((char*)b64Data);
  
  free(paddedData);
  free(encryptedData);
  free(b64Data);
  mbedtls_aes_free(&aes);
  
  return result;
}

// ==================== POST JSON REQUEST ====================
String makePostRequest(String endpoint, String jsonPayload) {
  if(!wifiConnected) return "";
  
  // ENKRIPSI PAYLOAD SEBELUM DIKIRIM (AES-256)
  String encryptedString = encryptPayload(jsonPayload);
  
  StaticJsonDocument<512> secureDoc;
  secureDoc["encrypted_payload"] = encryptedString;
  String securePayload;
  serializeJson(secureDoc, securePayload);
  
  WiFiClient client;
  HTTPClient http;
  
  String url = API_BASE_URL + endpoint;
  http.begin(client, url);
  http.addHeader("Content-Type", "application/json");
  
  int httpCode = http.POST(securePayload);
  String responsePayload = "";
  
  if(httpCode > 0) {
    responsePayload = http.getString();
  } else {
    Serial.printf("✗ HTTP Error: %d\n", httpCode);
  }
  
  http.end();
  return responsePayload;
}

// ==================== ENTRY SYSTEM ====================
void handleGateEntry(HardwareSerial &port, const char* label) {
  if(!port.available()) return;
  
  String data = port.readStringUntil('\n');
  data.trim();
  if(!data.startsWith("UID:")) return;
  
  String rfidUID = data.substring(4);
  rfidUID.trim();
  rfidUID.toUpperCase();
  
  // Karena Gate tidak menugaskan slot (hanya mengizinkan masuk),
  // kita kirim dummy slot 1, karena backend akan otomatis mengabaikannya
  // dan memilihkan slot apapun untuk kebutuhan pencatatan log.
  // Peta (Live Map) akan diupdate langsung oleh monitorIRSensors()!
  int dummySlot = 1;
  
  // Format JSON untuk Golang
  StaticJsonDocument<200> reqDoc;
  reqDoc["rfid_uid"] = rfidUID;
  reqDoc["slot_id"] = dummySlot;
  
  String requestBody;
  serializeJson(reqDoc, requestBody);
  
  String response = makePostRequest("gate/entry", requestBody);
  
  if(response.length() > 0) {
    StaticJsonDocument<1024> resDoc;
    deserializeJson(resDoc, response);
    
    if(resDoc["success"]) {
      String type = resDoc["data"]["resident_type"];
      String barcode = resDoc["data"]["barcode_token"] | "";
      String name = resDoc["data"]["resident_name"] | "Member";
      int cost = resDoc["data"]["cost"] | 5000;
      
      if(type == "local") {
        port.printf("OPEN:LOCAL:%s:SLOT%d\n", name.c_str(), dummySlot);
        Serial.println("✓ Gate OPEN (MEMBER: " + name + ")");
      } else {
        port.printf("OPEN:VISITOR:%d:%s:SLOT%d\n", cost, barcode.c_str(), dummySlot);
        Serial.println("✓ Gate OPEN (VISITOR)");
        Serial.println(">>> BARCODE ANDA: " + barcode + " <<<");
      }
    } else {
      Serial.println("✗ Entry Denied: " + response);
    }
  }
}

// ==================== EXIT SYSTEM ====================
void handleGateExit(HardwareSerial &port, const char* label) {
  if(!port.available()) return;
  
  String data = port.readStringUntil('\n');
  data.trim();
  
  StaticJsonDocument<200> reqDoc;
  
  if(data.startsWith("UID:")) {
    String uid = data.substring(4); uid.trim(); uid.toUpperCase();
    reqDoc["rfid_uid"] = uid;
  } else if(data.startsWith("BARCODE:")) {
    String barcode = data.substring(8); barcode.trim();
    reqDoc["barcode_token"] = barcode;
  } else return;
  
  String requestBody;
  serializeJson(reqDoc, requestBody);
  
  String response = makePostRequest("gate/exit", requestBody);
  
  if(response.length() > 0) {
    StaticJsonDocument<1024> resDoc;
    deserializeJson(resDoc, response);
    
    if(resDoc["success"]) {
      port.printf("OPEN:SUCCESS\n");
      Serial.println("✓ Exit Gate OPEN");
    } else {
      String msg = resDoc["message"] | "Error";
      port.printf("DENIED:%s\n", msg.c_str());
    }
  }
}
