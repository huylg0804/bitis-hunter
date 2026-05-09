function parseSensorMessage(payloadString) {
  const payload = JSON.parse(payloadString);

  return {
    status: String(payload.status || '').trim(),
    hr: Number(payload.hr),
    spo2: Number(payload.spo2),
    raw: payload,
  };
}

function validateSensorData(sensorData) {
  const isValidStatus = typeof sensorData.status === 'string' && sensorData.status.length > 0;
  const isValidHr = Number.isFinite(sensorData.hr) && sensorData.hr > 0;
  const isValidSpo2 = Number.isFinite(sensorData.spo2) && sensorData.spo2 >= 0;

  return isValidStatus && isValidHr && isValidSpo2;
}

function isDangerStatus(status) {
  return String(status).trim().toLowerCase() === 'danger';
}

module.exports = {
  parseSensorMessage,
  validateSensorData,
  isDangerStatus,
};