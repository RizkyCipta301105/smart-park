/**
 * GATE IN Controller - Fixed Version
 * Smart Parking System
 */

#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Servo.h>
#include <SoftwareSerial.h>

// PIN DEFINITIONS
#define SS_PIN      10
#define RST_PIN     7
#define IR_GATE     9
#define SERVO_PIN   5
#define BUZZER_PIN  4

// UART to ESP32
SoftwareSerial espSerial(2, 3);

// HARDWARE
MFRC522 rfid(SS_PIN, RST_PIN);
LiquidCrystal_I2C lcd(0x27, 16, 2);
Servo gateServo;

// STATE
bool gateOpen = false;
bool vehiclePassed = false;
String lastUID = "";
unsigned long lastScan = 0;
unsigned long gateOpenedAt = 0;
unsigned long lastIRChange = 0;
String currentFreeSlots = "A1,A2,A3,A4,A5"; // Default

// TIMING
const unsigned long MOVE_DURATION = 1200;
const unsigned long RFID_COOLDOWN = 2000;
const unsigned long RESPONSE_TIMEOUT = 5000;  // Diperpanjang ke 5 detik
const unsigned long GATE_TIMEOUT = 15000;      // 15 detik timeout
const unsigned long IR_DEBOUNCE = 300;         // Debounce untuk IR

// BEEP FUNCTIONS
void beep(int freq, int dur) {
  tone(BUZZER_PIN, freq, dur);
  delay(dur + 10);
  noTone(BUZZER_PIN);
}

void beepOK() { beep(2000, 150); }
void beepError() { beep(600, 300); }

void beepWelcome() {
  beep(2000, 100);
  delay(50);
  beep(2500, 100);
}

void beepVisitor() {
  for(int i=0; i<3; i++) {
    beep(1800, 80);
    delay(40);
  }
}

// FORMAT UID
String formatUID(byte *buffer, byte size) {
  String uid = "";
  for(byte i=0; i<size; i++) {
    if(buffer[i] < 0x10) uid += "0";
    uid += String(buffer[i], HEX);
  }
  uid.toUpperCase();
  return uid;
}

// FLUSH UART
void flushUART() {
  while(espSerial.available()) espSerial.read();
}

// DISPLAY
void display(String l1, String l2="") {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(l1);
  if(l2.length() > 0) {
    lcd.setCursor(0, 1);
    lcd.print(l2);
  }
}

// SETUP
void setup() {
  Serial.begin(9600);
  espSerial.begin(9600);
  
  SPI.begin();
  rfid.PCD_Init();
  
  pinMode(IR_GATE, INPUT_PULLUP);  // Tambahkan PULLUP
  pinMode(BUZZER_PIN, OUTPUT);
  
  gateServo.attach(SERVO_PIN);
  gateServo.write(0);  // Posisi tertutup
  
  lcd.init();
  lcd.backlight();
  
  display("Smart Parking", "Gate IN Ready");
  beepOK();
  delay(1500);
  
  display("Tap RFID Card", "Kosong:" + currentFreeSlots);
  
  Serial.println("=== Gate IN Ready ===");
  Serial.println("IR Status: " + String(digitalRead(IR_GATE)));
}

// MAIN LOOP
void loop() {
  if(!gateOpen) {
    // Cek apakah ada update slot kosong dari ESP32 saat nganggur
    if (espSerial.available()) {
      String msg = espSerial.readStringUntil('\n');
      msg.trim();
      if(msg.startsWith("FREE:")) {
        currentFreeSlots = msg.substring(5);
        if(currentFreeSlots == "FULL") {
          display("PARKIR PENUH", "Silakan tunggu");
        } else {
          display("Tap RFID Card", "Free:" + currentFreeSlots);
        }
      }
    }
    handleRFIDScan();
  } else {
    handleGateOpen();
  }
}

// RFID SCAN
void handleRFIDScan() {
  if(!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  
  String uid = formatUID(rfid.uid.uidByte, rfid.uid.size);
  Serial.println("=== RFID SCANNED ===");
  Serial.print("UID: ");
  Serial.println(uid);
  
  // Anti double scan
  if(uid == lastUID && millis() - lastScan < RFID_COOLDOWN) {
    Serial.println("Duplicate scan ignored");
    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
    return;
  }
  
  lastUID = uid;
  lastScan = millis();
  
  display("Processing...", "Please wait");
  beepOK();
  
  flushUART();
  
  // Send to ESP32
  espSerial.print("UID:");
  espSerial.println(uid);
  Serial.println("Sent to ESP32: UID:" + uid);
  
  // Wait response with feedback
  String response = "";
  unsigned long startTime = millis();
  int dots = 0;
  
  while(millis() - startTime < RESPONSE_TIMEOUT) {
    if(espSerial.available()) {
      response = espSerial.readStringUntil('\n');
      response.trim();
      Serial.println("Response from ESP32: " + response);
      break;
    }
    
    // Show waiting animation
    if((millis() - startTime) % 500 == 0) {
      String waitMsg = "Please wait";
      for(int i=0; i<dots; i++) waitMsg += ".";
      display("Processing...", waitMsg);
      dots = (dots + 1) % 4;
    }
  }
  
  // Process response
  if(response.length() == 0) {
    Serial.println("ERROR: No response from ESP32");
    display("Connection Error", "Check ESP32");
    beepError();
    delay(2000);
  } 
  else if(response.startsWith("OPEN:LOCAL:")) {
    Serial.println("Access: LOCAL RESIDENT");
    // Format: "OPEN:LOCAL:Name:SLOT3"
    int slotPos = response.lastIndexOf(":SLOT");
    String name = response.substring(11, slotPos);
    String slotInfo = response.substring(slotPos + 1);
    
    display("Welcome!", name);
    beepWelcome();
    delay(1500);
    display("Please park at", slotInfo);
    delay(2000);
    openGate();
  } 
  else if(response.startsWith("OPEN:VISITOR:")) {
    Serial.println("Access: VISITOR");
    // Format: "OPEN:VISITOR:5000:BARK123:SLOT3"
    int firstColon = response.indexOf(':', 13);
    int secondColon = response.indexOf(':', firstColon + 1);
    int slotPos = response.lastIndexOf(":SLOT");
    
    String costStr = response.substring(13, firstColon);
    String barcode = response.substring(secondColon + 1, slotPos);
    String slotInfo = response.substring(slotPos + 1);
    
    display("Visitor Entry", "Rp " + costStr);
    beepVisitor();
    delay(1500);
    display("Park at:", slotInfo);
    delay(1500);
    display("Barcode:", barcode);
    delay(2000);
    openGate();
  } 
  else if(response.startsWith("DENIED:")) {
    String reason = response.substring(7);
    Serial.println("Access DENIED: " + reason);
    display("Access Denied!", reason);
    beepError();
    delay(3000);
  } 
  else if(response.startsWith("ERROR:")) {
    Serial.println("System ERROR: " + response.substring(6));
    display("System Error", response.substring(6));
    beepError();
    delay(3000);
  }
  else {
    Serial.println("Unknown response: " + response);
    display("Unknown Response", "Try again");
    beepError();
    delay(2000);
  }
  
  if(currentFreeSlots == "FULL") {
    display("PARKIR PENUH", "Silakan tunggu");
  } else {
    display("Tap RFID Card", "Free:" + currentFreeSlots);
  }
  
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}

// OPEN GATE
void openGate() {
  Serial.println("=== OPENING GATE ===");
  display("Gate Opening", "Please enter");
  
  gateServo.write(90);  // Buka palang
  gateOpen = true;
  vehiclePassed = false;
  gateOpenedAt = millis();
  lastIRChange = millis();
  
  beepOK();
  delay(MOVE_DURATION);  // Tunggu servo selesai bergerak
  
  Serial.println("Gate opened, waiting for vehicle");
  display("Please Enter", "Drive through");
}

// HANDLE GATE OPEN - FIXED LOGIC
void handleGateOpen() {
  int irStatus = digitalRead(IR_GATE);
  
  // Deteksi kendaraan lewat (IR terhalang)
  // IR sensor biasanya: HIGH = tidak ada halangan, LOW = ada halangan
  if(irStatus == LOW && !vehiclePassed) {
    if(millis() - lastIRChange > IR_DEBOUNCE) {
      Serial.println(">>> Vehicle detected passing through");
      display("Vehicle Passing", "Please wait...");
      vehiclePassed = true;
      lastIRChange = millis();
    }
  }
  
  // Kendaraan sudah lewat (IR bebas lagi)
  if(irStatus == HIGH && vehiclePassed) {
    if(millis() - lastIRChange > IR_DEBOUNCE) {
      Serial.println(">>> Vehicle passed, closing gate");
      closeGate();
      return;
    }
  }
  
  // Timeout jika terlalu lama
  if(millis() - gateOpenedAt > GATE_TIMEOUT) {
    Serial.println(">>> Gate timeout, force closing");
    display("Timeout!", "Closing gate");
    delay(1000);
    closeGate();
  }
  
  // Update IR change time
  static int lastIRStatus = HIGH;
  if(irStatus != lastIRStatus) {
    lastIRChange = millis();
    lastIRStatus = irStatus;
  }
}

// CLOSE GATE
void closeGate() {
  Serial.println("=== CLOSING GATE ===");
  display("Gate Closing", "Thank you!");
  
  gateServo.write(0);  // Tutup palang
  beepOK();
  delay(MOVE_DURATION);  // Tunggu servo selesai bergerak
  
  gateOpen = false;
  vehiclePassed = false;
  
  delay(500);
  if(currentFreeSlots == "FULL") {
    display("PARKIR PENUH", "Silakan tunggu");
  } else {
    display("Tap RFID Card", "Free:" + currentFreeSlots);
  }
  Serial.println("Gate closed, ready for next vehicle");
}
