#include <WiFi.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>
#include <ArduinoJson.h>

// 1. Konfigurasi WiFi
const char* ssid = "NAMA_WIFI_ANDA";
const char* password = "PASSWORD_WIFI_ANDA";

// 2. Konfigurasi Endpoint Backend Go
// Ganti dengan IP Address komputer/laptop Anda (cek via 'ipconfig' atau 'ifconfig')
const char* serverName = "http://192.168.1.5:8080/api/gate/entry"; 

// 3. Konfigurasi Pin RFID (MFRC522)
#define SS_PIN 5
#define RST_PIN 22
MFRC522 rfid(SS_PIN, RST_PIN);

void setup() {
  Serial.begin(115200);
  
  // Setup WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to WiFi!");

  // Setup RFID
  SPI.begin();
  rfid.PCD_Init();
  Serial.println("Tap an RFID/NFC tag on the reader...");
}

void loop() {
  // Cek apakah ada kartu baru yang di-tap
  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;

  // Membaca UID dari Kartu
  String uidString = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    uidString += String(rfid.uid.uidByte[i] < 0x10 ? "0" : "");
    uidString += String(rfid.uid.uidByte[i], HEX);
  }
  uidString.toUpperCase();
  Serial.println("Card UID: " + uidString);

  // Jika WiFi terkoneksi, kirim data ke Backend Go
  if(WiFi.status() == WL_CONNECTED){
    HTTPClient http;
    http.begin(serverName);
    http.addHeader("Content-Type", "application/json");

    // Membuat JSON Body {"rfid_uid": "A3CFF6E1", "slot_id": 1}
    StaticJsonDocument<200> doc;
    doc["rfid_uid"] = uidString;
    doc["slot_id"] = 1; // Opsional: logika slot parkir bisa dinamis
    
    String requestBody;
    serializeJson(doc, requestBody);
    
    Serial.println("Sending Request: " + requestBody);

    // Kirim POST Request
    int httpResponseCode = http.POST(requestBody);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("HTTP Response code: " + String(httpResponseCode));
      Serial.println("Server Response: " + response);
      
      // Jika berhasil (Status 200), gerakkan servo buka palang
      if (httpResponseCode == 200) {
         Serial.println("✅ Akses Diterima! Membuka Palang Pintu...");
         // TODO: Logika Servo.write(90); di sini
      } else {
         Serial.println("❌ Akses Ditolak atau Parkir Penuh!");
      }
    }
    else {
      Serial.print("Error code: ");
      Serial.println(httpResponseCode);
    }
    http.end(); // Bebaskan resource
  }

  // Beri jeda 3 detik sebelum membaca kartu lagi
  delay(3000);
}
