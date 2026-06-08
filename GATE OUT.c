/**
 * ========== ARDUINO GATE OUT (Fixed Version) ==========
 * - Fixed IR sensor logic dengan debouncing
 * - Payment verification untuk visitor
 * - Direct exit untuk local resident
 */

#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Servo.h>
#include <SoftwareSerial.h>

// ==================== PIN DEFINITIONS ====================
#define SS_PIN      10  // RFID SDA
#define RST_PIN     7   // RFID RST
#define IR_GATE     9   // IR Sensor untuk deteksi kendaraan
#define SERVO_PIN   5   // Servo motor palang
#define BUZZER_PIN  4   // Buzzer

// ==================== UART to ESP32 ====================
SoftwareSerial espSerial(2, 3); // RX = 2, TX = 3

// ==================== HARDWARE OBJECTS ====================
MFRC522 rfid(SS_PIN, RST_PIN);
LiquidCrystal_I2C lcd(0x27, 16, 2);
Servo gateServo;

// ==================== STATE VARIABLES ====================
bool gateOpen = false;
bool vehiclePassed = false;
char lastUID[32] = "";
unsigned long lastScan = 0;
unsigned long gateOpenedAt = 0;
unsigned long lastIRChange = 0;

// ==================== TIMING CONFIGURATION ====================
const unsigned long MOVE_DURATION = 1200;   // Waktu gerak servo (ms)
const unsigned long RFID_COOLDOWN = 2000;   // Anti double scan (ms)
const unsigned long RESPONSE_TIMEOUT = 5000; // Timeout tunggu ESP32 (ms)
const unsigned long GATE_TIMEOUT = 15000;   // Max waktu gate terbuka (ms)
const unsigned long IR_DEBOUNCE = 300;      // Debounce untuk IR sensor

// ==================== BUFFERS ====================
char uidBuf[32];         // formatted UID
char respBuf[128];       // response from ESP32
char tmpBuf[64];         // temporary small buffer

// ==================== HELPER FUNCTIONS ====================
void beepOK() {
  tone(BUZZER_PIN, 2000, 150);
  delay(160);
  noTone(BUZZER_PIN);
}

void beepError() {
  tone(BUZZER_PIN, 600, 300);
  delay(310);
  noTone(BUZZER_PIN);
}

void beepSuccess() {
  // Success exit beep
  tone(BUZZER_PIN, 2200, 100);
  delay(150);
  tone(BUZZER_PIN, 2600, 150);
  delay(160);
  noTone(BUZZER_PIN);
}

void beepWarning() {
  // Warning beep for payment issues
  for (int i = 0; i < 4; i++) {
    tone(BUZZER_PIN, 1000, 100);
    delay(150);
  }
  noTone(BUZZER_PIN);
}

// formatUID writes uppercase hex into uidOut
void formatUID(uint8_t *buffer, byte size, char *uidOut, size_t outSize) {
  size_t pos = 0;
  for (byte i = 0; i < size && pos + 2 < outSize; i++) {
    uint8_t v = buffer[i];
    int written = snprintf(uidOut + pos, outSize - pos, "%02X", v);
    if (written < 0) break;
    pos += written;
  }
  uidOut[pos] = '\0';
}

void flushUART() {
  while (espSerial.available()) {
    espSerial.read();
  }
}

void displayMessage(const char *line1, const char *line2) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(line1);
  if (line2 != NULL && line2[0] != '\0') {
    lcd.setCursor(0, 1);
    lcd.print(line2);
  }
}

// ==================== SETUP ====================
void setup() {
  Serial.begin(9600);
  espSerial.begin(9600);
  
  SPI.begin();
  rfid.PCD_Init();
  
  pinMode(IR_GATE, INPUT_PULLUP);  // PULLUP untuk IR sensor
  pinMode(BUZZER_PIN, OUTPUT);
  
  gateServo.attach(SERVO_PIN);
  gateServo.write(0); // Gate closed position
  
  lcd.init();
  lcd.backlight();
  
  displayMessage("Smart Parking", "Gate OUT Ready");
  beepOK();
  delay(1500);
  
  displayMessage("Tap RFID Card", "to Exit");
  
  Serial.println(F("╔════════════════════════════════════╗"));
  Serial.println(F("║    GATE OUT Controller v2.0       ║"));
  Serial.println(F("║  Fixed IR Logic + Payment Check   ║"));
  Serial.println(F("╚════════════════════════════════════╝"));
  Serial.print(F("IR Status: "));
  Serial.println(digitalRead(IR_GATE) == HIGH ? "CLEAR" : "BLOCKED");
}

// ==================== MAIN LOOP ====================
void loop() {
  if (!gateOpen) {
    handleRFIDScan();
  } else {
    handleGateOpen();
  }
}

// ==================== RFID SCAN HANDLER ====================
void handleRFIDScan() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) {
    return;
  }
  
  formatUID(rfid.uid.uidByte, rfid.uid.size, uidBuf, sizeof(uidBuf));
  Serial.println();
  Serial.println(F("┌─────────────────────────────────────┐"));
  Serial.print(F("│ UID Detected: "));
  Serial.print(uidBuf);
  for(int i=strlen(uidBuf); i<18; i++) Serial.print(" ");
  Serial.println(F("│"));
  Serial.println(F("└─────────────────────────────────────┘"));
  
  // Anti double scan
  if (strcmp(uidBuf, lastUID) == 0 && millis() - lastScan < RFID_COOLDOWN) {
    Serial.println(F("→ Cooldown active, ignoring duplicate scan"));
    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
    return;
  }
  
  strncpy(lastUID, uidBuf, sizeof(lastUID));
  lastUID[sizeof(lastUID)-1] = '\0';
  lastScan = millis();
  
  displayMessage("Processing...", "Please wait");
  beepOK();
  
  flushUART();
  
  // Send UID to ESP32
  espSerial.print("UID:");
  espSerial.println(uidBuf);
  Serial.print(F("→ Sent to ESP32: UID:"));
  Serial.println(uidBuf);
  
  // Wait for response from ESP32
  if (!waitForESP32Response(respBuf, sizeof(respBuf), RESPONSE_TIMEOUT)) {
    // timeout handled in function
  }
  
  // Process response
  processExitResponse(respBuf);
  
  // Reset RFID
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}

// ==================== WAIT FOR ESP32 RESPONSE ====================
bool waitForESP32Response(char *outBuf, size_t outLen, unsigned long timeoutMs) {
  outBuf[0] = '\0';
  unsigned long startTime = millis();
  
  Serial.println(F("← Waiting for ESP32 response..."));
  
  size_t pos = 0;
  int dots = 0;
  
  while (millis() - startTime < timeoutMs) {
    if (espSerial.available()) {
      int c = espSerial.read();
      if (c == '\r') continue;
      if (c == '\n') break;
      if (pos < outLen - 1) {
        outBuf[pos++] = (char)c;
      }
    }
    
    // Show waiting animation
    if ((millis() - startTime) % 500 == 0) {
      snprintf(tmpBuf, sizeof(tmpBuf), "Wait");
      for(int i=0; i<dots; i++) strcat(tmpBuf, ".");
      displayMessage("Processing...", tmpBuf);
      dots = (dots + 1) % 4;
    }
  }
  outBuf[pos] = '\0';
  
  if (pos > 0) {
    // Trim whitespace
    while (pos > 0 && (outBuf[pos-1] == '\n' || outBuf[pos-1] == '\r' || outBuf[pos-1] == ' ')) {
      outBuf[--pos] = '\0';
    }
    Serial.print(F("← Received: "));
    Serial.println(outBuf);
    return true;
  } else {
    Serial.println(F("✗ Timeout: No response from ESP32"));
    displayMessage("Connection Error", "Check ESP32");
    beepError();
    delay(2000);
    displayMessage("Tap RFID Card", "to Exit");
    return false;
  }
}

// ==================== PROCESS EXIT RESPONSE ====================
void processExitResponse(const char *response) {
  if (response == NULL || response[0] == '\0') {
    return; // Already handled in waitForESP32Response
  }
  
  if (strncmp(response, "OPEN:", 5) == 0) {
    handleExitApproved(response);
  }
  else if (strncmp(response, "WAIT:", 5) == 0) {
    handleWaitPayment(response);
  }
  else if (strncmp(response, "DENIED:", 7) == 0) {
    handleDenied(response);
  }
  else if (strncmp(response, "ERROR:", 6) == 0) {
    handleError(response);
  }
  else {
    Serial.println(F("✗ Unknown response format"));
    displayMessage("System Error", "Unknown response");
    beepError();
    delay(2000);
    displayMessage("Tap RFID Card", "to Exit");
  }
}

// ==================== HANDLE EXIT APPROVED ====================
void handleExitApproved(const char *response) {
  // Response formats:
  // LOCAL: "OPEN:LOCAL:Name"
  // VISITOR: "OPEN:VISITOR:2h30m:5000"
  
  const char *p = response + 5; // after "OPEN:"
  
  if (strncmp(p, "LOCAL:", 6) == 0) {
    // Local resident - free exit
    const char *name = p + 6;
    
    Serial.println(F("✓ Exit Approved - LOCAL RESIDENT"));
    Serial.print(F("  Name: "));
    Serial.println(name);
    
    displayMessage("Thank you!", name);
    beepSuccess();
    delay(2000);
    displayMessage("Have a safe", "journey!");
    delay(1500);
    
    Serial.println(F("╔════════════════════════════════════╗"));
    Serial.println(F("║      LOCAL RESIDENT EXIT          ║"));
    Serial.println(F("╠════════════════════════════════════╣"));
    Serial.print(F("║ Name: "));
    Serial.print(name);
    for(int i=strlen(name); i<28; i++) Serial.print(" ");
    Serial.println(F("║"));
    Serial.println(F("║ FREE PARKING                      ║"));
    Serial.println(F("╚════════════════════════════════════╝"));
    Serial.println();
    
    openGate();
  }
  else if (strncmp(p, "VISITOR:", 8) == 0) {
    // Visitor with payment verified
    // Format: "OPEN:VISITOR:2h30m:5000"
    const char *q = p + 8;
    const char *colon = strchr(q, ':');
    
    char duration[32] = "";
    char costStr[16] = "0";
    int cost = 0;
    
    if (colon != NULL) {
      size_t len = colon - q;
      if (len >= sizeof(duration)) len = sizeof(duration)-1;
      strncpy(duration, q, len);
      duration[len] = '\0';
      strncpy(costStr, colon + 1, sizeof(costStr)-1);
      costStr[sizeof(costStr)-1] = '\0';
      cost = atoi(costStr);
    } else {
      strncpy(duration, q, sizeof(duration)-1);
      duration[sizeof(duration)-1] = '\0';
    }
    
    Serial.println(F("✓ Exit Approved - VISITOR (PAID)"));
    Serial.print(F("  Duration: "));
    Serial.println(duration);
    Serial.print(F("  Amount: Rp "));
    Serial.println(cost);
    
    displayMessage("Exit Success!", duration);
    beepSuccess();
    delay(2000);
    
    snprintf(tmpBuf, sizeof(tmpBuf), "Rp %d", cost);
    displayMessage("Paid:", tmpBuf);
    delay(2000);
    
    Serial.println(F("╔════════════════════════════════════╗"));
    Serial.println(F("║         VISITOR EXIT              ║"));
    Serial.println(F("╠════════════════════════════════════╣"));
    Serial.print(F("║ Duration: "));
    Serial.print(duration);
    for(int i=strlen(duration); i<24; i++) Serial.print(" ");
    Serial.println(F("║"));
    Serial.print(F("║ Amount:   Rp "));
    Serial.print(cost);
    for(int i=snprintf(tmpBuf,sizeof(tmpBuf),"%d",cost); i<19; i++) Serial.print(" ");
    Serial.println(F("║"));
    Serial.println(F("║ Status:   PAID                    ║"));
    Serial.println(F("║ Thank you for parking!            ║"));
    Serial.println(F("╚════════════════════════════════════╝"));
    Serial.println();
    
    openGate();
  }
  else {
    // Fallback for other OPEN formats
    displayMessage("Exit Approved", "Thank you!");
    beepSuccess();
    delay(2000);
    openGate();
  }
}

// ==================== HANDLE WAIT PAYMENT ====================
void handleWaitPayment(const char *response) {
  // Format: "WAIT:PAYMENT_PENDING:5000" or "WAIT:UNPAID"
  const char *p = response + 5;
  const char *colon = strchr(p, ':');
  
  char amountStr[16] = "";
  if (colon != NULL) {
    strncpy(amountStr, colon + 1, sizeof(amountStr)-1);
    amountStr[sizeof(amountStr)-1] = '\0';
  }
  
  Serial.println(F("⚠ PAYMENT REQUIRED"));
  Serial.print(F("  Status: "));
  Serial.println(p);
  if (strlen(amountStr) > 0) {
    Serial.print(F("  Amount: Rp "));
    Serial.println(amountStr);
  }
  
  displayMessage("Payment Needed", "Not yet paid!");
  beepWarning(); // 4 beeps
  delay(2000);
  
  if (strlen(amountStr) > 0) {
    snprintf(tmpBuf, sizeof(tmpBuf), "Rp %s", amountStr);
    displayMessage("Amount:", tmpBuf);
    delay(2000);
  }
  
  displayMessage("Visit Counter", "to pay first");
  delay(2500);
  
  displayMessage("Tap RFID Card", "to Exit");
  
  Serial.println(F("→ Exit denied: Payment verification required"));
}

// ==================== HANDLE DENIED ====================
void handleDenied(const char *response) {
  const char *reason = response + 7;
  if (reason[0] == '\0') reason = "Access Denied";
  
  Serial.println(F("✗ Exit Denied"));
  Serial.print(F("  Reason: "));
  Serial.println(reason);
  
  displayMessage("Access Denied!", reason);
  beepError();
  delay(3000);
  displayMessage("Tap RFID Card", "to Exit");
}

// ==================== HANDLE ERROR ====================
void handleError(const char *response) {
  const char *error = response + 6;
  if (error[0] == '\0') error = "System Error";
  
  Serial.println(F("✗ System Error"));
  Serial.print(F("  Error: "));
  Serial.println(error);
  
  if (strcmp(error, "NO_WIFI") == 0) {
    displayMessage("WiFi Error", "System offline");
  } else if (strcmp(error, "API_FAILED") == 0) {
    displayMessage("Server Error", "Try again");
  } else if (strcmp(error, "NO_PARKING") == 0) {
    displayMessage("No Record", "Not parked here");
  } else {
    displayMessage("System Error", error);
  }
  
  beepError();
  delay(3000);
  displayMessage("Tap RFID Card", "to Exit");
}

// ==================== OPEN GATE ====================
void openGate() {
  Serial.println(F("→ Opening gate..."));
  displayMessage("Gate Opening", "Please exit");
  
  gateServo.write(90); // Open position
  gateOpen = true;
  vehiclePassed = false;
  gateOpenedAt = millis();
  lastIRChange = millis();
  
  beepOK();
  delay(MOVE_DURATION);
  
  Serial.println(F("✓ Gate opened, waiting for vehicle"));
  displayMessage("Please Exit", "Drive through");
}

// ==================== HANDLE GATE OPEN (FIXED LOGIC) ====================
void handleGateOpen() {
  int irStatus = digitalRead(IR_GATE);
  
  // Deteksi kendaraan lewat (IR terhalang = LOW)
  if (irStatus == LOW && !vehiclePassed) {
    if (millis() - lastIRChange > IR_DEBOUNCE) {
      Serial.println(F(">>> Vehicle detected passing"));
      displayMessage("Vehicle Passing", "Please wait...");
      vehiclePassed = true;
      lastIRChange = millis();
    }
  }
  
  // Kendaraan sudah lewat (IR bebas = HIGH)
  if (irStatus == HIGH && vehiclePassed) {
    if (millis() - lastIRChange > IR_DEBOUNCE) {
      Serial.println(F(">>> Vehicle cleared, closing gate"));
      closeGate();
      return;
    }
  }
  
  // Timeout safety
  if (millis() - gateOpenedAt > GATE_TIMEOUT) {
    Serial.println(F(">>> Gate timeout, force closing"));
    displayMessage("Timeout!", "Closing gate");
    delay(1000);
    closeGate();
  }
  
  // Track IR changes for debouncing
  static int lastIRStatus = HIGH;
  if (irStatus != lastIRStatus) {
    lastIRChange = millis();
    lastIRStatus = irStatus;
  }
}

// ==================== CLOSE GATE ====================
void closeGate() {
  Serial.println(F("→ Closing gate..."));
  displayMessage("Gate Closing", "Thank you!");
  
  gateServo.write(0); // Close position
  beepOK();
  delay(MOVE_DURATION);
  
  gateOpen = false;
  vehiclePassed = false;
  Serial.println(F("✓ Gate closed\n"));
  
  delay(500);
  displayMessage("Tap RFID Card", "to Exit");
}
