export const INITIAL_SPOTS = [
  { id: '1', name: 'A-01', occupied: true, vehiclePlate: 'B 1234 PEN', updatedAt: '10:12:04' },
  { id: '2', name: 'A-02', occupied: false, updatedAt: '09:44:21' },
  { id: '3', name: 'A-03', occupied: true, vehiclePlate: 'B 911 AMG', updatedAt: '10:28:56' },
  { id: '4', name: 'A-04', occupied: false, updatedAt: '10:01:15' },
  { id: '5', name: 'A-05', occupied: false, updatedAt: '08:15:30' },
  { id: '6', name: 'A-06', occupied: true, vehiclePlate: 'D 333 XYZ', updatedAt: '10:31:02' },
  { id: '7', name: 'B-01', occupied: true, vehiclePlate: 'L 7788 SBY', updatedAt: '10:33:20' },
  { id: '8', name: 'B-02', occupied: false, updatedAt: '07:22:11' },
  { id: '9', name: 'B-03', occupied: false, updatedAt: '10:19:43' },
  { id: '10', name: 'B-04', occupied: true, vehiclePlate: 'B 2216 PEN', updatedAt: '10:32:27' },
  { id: '11', name: 'B-05', occupied: false, updatedAt: '06:05:01' },
  { id: '12', name: 'B-06', occupied: false, updatedAt: '09:12:59' },
];

export const MOCK_PLATES_PRESETS = [
  { plate: 'B 1234 ABC', owner: 'Rian Wijaya', vehicle: 'Hyundai Ioniq 5', rfid: '0x82A1C' },
  { plate: 'B 2216 PEN', owner: 'SmartPark Admin', vehicle: 'Tesla Model Y', rfid: '0xF3D9E' },
  { plate: 'D 9999 KNG', owner: 'Siti Rahma', vehicle: 'Honda Civic RS', rfid: '0xA4C18' },
  { plate: 'L 2828 SBY', owner: 'Budi Santoso', vehicle: 'Toyota Innova Zenix', rfid: '0x1F2E3' },
  { plate: 'B 911 AMG', owner: 'Kevin Pratama', vehicle: 'Porsche 911 GT3', rfid: '0xE8B7A' },
];

export const INITIAL_LOGS = [
  { id: 'l1', timestamp: '10:33:17', type: 'API', level: 'success', message: 'POST /v2/sync Success. PostgreSQL latency: 12ms' },
  { id: 'l2', timestamp: '10:33:20', type: 'ALPR', level: 'info', message: 'Plate Identified: L 7788 SBY. Confidence: 98.2%' },
  { id: 'l3', timestamp: '10:33:22', type: 'RFID', level: 'success', message: 'Tag Authorized: 0x82A1C. UID: User-35 (Rian W.)' },
  { id: 'l4', timestamp: '10:33:25', type: 'ALPR', level: 'info', message: 'Plate Identified: B 1234 ABC. Confidence: 94.3%' },
  { id: 'l5', timestamp: '10:33:27', type: 'API', level: 'success', message: 'POST /v2/sync Success. PostgreSQL latency: 16ms' },
  { id: 'l6', timestamp: '10:33:30', type: 'ALPR', level: 'info', message: 'Plate Identified: B 2216 PEN. Confidence: 97.4%' },
  { id: 'l7', timestamp: '10:33:32', type: 'IOT', level: 'warning', message: 'Node 02: Pulse heartbeat. Temp: 32C. RSSI: -73dBm' },
  { id: 'l8', timestamp: '10:33:35', type: 'IOT', level: 'info', message: 'RFID Reader Active on Sector-01 gate' },
  { id: 'l9', timestamp: '10:33:37', type: 'RFID', level: 'success', message: 'Tag Authorized: 0x22B5D. UID: User-49 (Siti R.)' },
];

export const DEVICE_STATUSES = [
  { id: 'd1', name: 'Master Entrance Gate RFID', status: 'ONLINE', ip: '192.168.1.150', ping: 4 },
  { id: 'd2', name: 'Sector-01 Barrier Servo', status: 'ONLINE', ip: '192.168.1.151', ping: 6 },
  { id: 'd3', name: 'ALPR Camera Yolov8', status: 'ONLINE', ip: '192.168.1.162', ping: 12 },
  { id: 'd4', name: 'Ultrasonic Array Sector A', status: 'ONLINE', ip: '192.168.1.120', ping: 8 },
  { id: 'd5', name: 'Ultrasonic Array Sector B', status: 'ONLINE', ip: '192.168.1.121', ping: 9 },
  { id: 'd6', name: 'Exit Gate Controller Esp32', status: 'ONLINE', ip: '192.168.1.155', ping: 7 },
];

export const TECH_STACK = [
  {
    name: 'React / Vite',
    category: 'FRONTEND',
    description: 'Antarmuka modern SPA yang menggunakan React 19 & Tailwind CSS v4 untuk performa visual optimal dan responsivitas penuh.',
    details: 'Menerapkan dynamic state, context monitoring real-time, asset rendering canvas, dan micro-interactions menggunakan Framer Motion.',
    endpoints: [
      'GET / - Web Client Interface',
      'WebSocket: /ws/live-dashboard - State syncing'
    ],
    codeSnippet: `// React 19 Frontend Component
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export function DashboardIndicator({ count }) {
  return (
    <motion.div
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
      className="text-cyan-400 font-mono text-3xl"
    >
      {count} FREE SPOTS
    </motion.div>
  );
}`
  },
  {
    name: 'Golang / Postgres',
    category: 'BACKEND',
    description: 'RESTful API & Server WebSocket berkinerja tinggi yang disandarkan pada Go Fiber Framework dan basis data PostgreSQL.',
    details: 'Menangani routing ultra-cepat (<5ms), sinkronisasi concurrent state untuk ratusan slot parkir, dan integrasi webhook hardware.',
    endpoints: [
      'GET /api/v2/parking/spots - Fetch all grid states',
      'POST /api/v2/parking/sync - Sync hardware status',
      'POST /api/v2/gate/trigger - Remote barrier control'
    ],
    codeSnippet: `package main

import (
  "github.com/gofiber/fiber/v2"
)

func main() {
  app := fiber.New()
  app.Get("/api/v2/parking/spots", func(c *fiber.Ctx) error {
    return c.JSON(fiber.Map{
      "status": "success",
      "spots":  getAvailableSpots(),
    })
  })
  app.Listen(":3000")
}`
  },
  {
    name: 'ESP32 / RFID',
    category: 'HARDWARE',
    description: 'Sistem mikrokontroler berbasis Espressif ESP32 dengan modul pembaca RFID RC522 dan sensor jarak ultrasonik HC-SR04.',
    details: 'Termasuk sirkuit sensor nirkabel yang mengamati status okupansi di setiap lantai, mengendalikan servo gerbang bypass, dan bersuara via WiFi.',
    endpoints: [
      'MQTT: /topic/sensor/ultrasonic - Publish spot states',
      'HTTP POST to Go-fiber: /api/v2/rfid/auth'
    ],
    codeSnippet: `#include <SPI.h>
#include <MFRC522.h>
#include <WiFi.h>

#define SS_PIN 21
#define RST_PIN 22
MFRC522 rfid(SS_PIN, RST_PIN);

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  connectWiFi();
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent()) return;
  String cardUID = getCardUID();
  sendAuthRequest(cardUID);
}`
  },
  {
    name: 'YOLOv8 / Postman',
    category: 'ML',
    description: 'Deteksi plat nomor otomatis (ALPR) dan klasifikasi kendaraan real-time menggunakan computer vision YOLOv8.',
    details: 'Model dilatih secara lokal untuk membaca plat nomor kendaraan Indonesia, dioptimalkan dengan TensorRT guna mencapai inference di bawah 20ms.',
    endpoints: [
      'Inference: YOLOv8-nano-alpr.pt',
      'POST /api/v2/ml/inference - Image segmentation & OCR'
    ],
    codeSnippet: `from ultralytics import YOLO
import cv2

model = YOLO('models/yolov8n-alpr.pt')

def process_frame(frame):
    results = model(frame)
    detected_plates = []
    for r in results:
        for box in r.boxes:
            plate_text = crop_and_ocr(frame, box.xyxy[0])
            detected_plates.append({
                "plate": plate_text,
                "confidence": float(box.conf[0])
            })
    return detected_plates`
  }
];
