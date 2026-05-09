const { getFirestore, savePacket, getLatestPacket } = require('./firebase');
const { createMqttGateway } = require('./mqttGateway');
const { createHttpServer } = require('./httpServer');
const { parseSensorMessage, validateSensorData, isDangerStatus } = require('./parser');
const { triggerEmergency } = require('./alerts');

class SensorPipeline {
  constructor(db) {
    this.db = db;
  }

  async process(topic, payloadString) {
    try {
      // 1. Parse raw MQTT payload
      const sensorData = parseSensorMessage(payloadString);

      // 2. Validate sensor data
      if (!validateSensorData(sensorData)) {
        console.warn('Sensor data validation failed:', sensorData);
        return;
      }

      // 3. Save to database
      const savedPacket = await savePacket(this.db, sensorData);

      // 4. Check for emergency conditions
      if (isDangerStatus(savedPacket.status)) {
        await triggerEmergency(savedPacket);
      }

      console.info('Sensor data processed successfully:', {
        status: savedPacket.status,
        hr: savedPacket.hr,
        spo2: savedPacket.spo2
      });

    } catch (error) {
      console.error('Pipeline processing failed:', error.message || error);
    }
  }
}

async function createServices() {
  const { DISABLE_MQTT } = process.env;

  // Initialize database
  const db = getFirestore();

  // Create sensor processing pipeline
  const pipeline = new SensorPipeline(db);

  // Initialize MQTT gateway (if enabled)
  if (!DISABLE_MQTT) {
    createMqttGateway(db, (topic, payload) => pipeline.process(topic, payload));
  } else {
    console.info('MQTT Gateway disabled');
  }

  // Initialize HTTP server
  createHttpServer(db, getLatestPacket);

  return { db, pipeline };
}

module.exports = { createServices, SensorPipeline };