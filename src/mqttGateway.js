const mqtt = require('mqtt');
const {
  MQTT_BROKER_URL = 'mqtt://test.mosquitto.org',
  MQTT_TOPIC = 'hackathon/stroke_detection/sensor_data',
} = process.env;

function createMqttGateway(db, onSensorData) {
  const client = mqtt.connect(MQTT_BROKER_URL, {
    reconnectPeriod: 5000,
  });

  client.on('connect', () => {
    console.info(`MQTT Gateway connected to ${MQTT_BROKER_URL}`);
    client.subscribe(MQTT_TOPIC, { qos: 0 }, (err) => {
      if (err) {
        console.error('MQTT subscribe error:', err.message || err);
        return;
      }
      console.info(`MQTT Gateway subscribed to topic: ${MQTT_TOPIC}`);
    });
  });

  client.on('reconnect', () => {
    console.info('MQTT Gateway reconnecting...');
  });

  client.on('error', (error) => {
    console.error('MQTT Gateway error:', error.message || error);
  });

  client.on('message', async (topic, payloadBuffer) => {
    const payloadString = payloadBuffer.toString('utf8');
    console.info(`MQTT Gateway received message on ${topic}: ${payloadString}`);

    try {
      await onSensorData(topic, payloadString);
    } catch (error) {
      console.error('MQTT Gateway processing failed:', error.message || error);
    }
  });

  return client;
}

module.exports = {
  createMqttGateway,
};