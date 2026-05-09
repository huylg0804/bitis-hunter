const axios = require('axios');

const {
  TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHAT_ID,
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_FROM_NUMBER,
  TWILIO_TARGET_NUMBER,
  ALERT_THROTTLE_SECONDS = 300,
} = process.env;

let lastAlertTs = 0;

function buildAlertMessage(data) {
  return `⚠️ Emergency alert from ESP32 patient monitor:\n- Status: ${data.status}\n- HR: ${data.hr}\n- SpO2: ${data.spo2}\n- Time: ${data.receivedAt}`;
}

async function sendTelegramAlert(message) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn('Telegram alert skipped because TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured.');
    return;
  }

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  await axios.post(url, { chat_id: TELEGRAM_CHAT_ID, text: message }, { timeout: 10000 });
  console.info('Telegram alert sent.');
}

async function sendTwilioSms(message) {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_FROM_NUMBER || !TWILIO_TARGET_NUMBER) {
    console.warn('Twilio SMS skipped because Twilio credentials are incomplete.');
    return;
  }

  const auth = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64');
  const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
  const params = new URLSearchParams();
  params.append('From', TWILIO_FROM_NUMBER);
  params.append('To', TWILIO_TARGET_NUMBER);
  params.append('Body', message);

  await axios.post(url, params.toString(), {
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    timeout: 10000,
  });
  console.info('Twilio SMS alert sent.');
}

async function triggerEmergency(data) {
  const now = Date.now();
  const throttleMs = Number(ALERT_THROTTLE_SECONDS) * 1000;

  if (now - lastAlertTs < throttleMs) {
    console.info('Emergency alert throttled to avoid duplicate notifications.');
    return;
  }

  lastAlertTs = now;
  const message = buildAlertMessage(data);

  try {
    await Promise.all([sendTelegramAlert(message), sendTwilioSms(message)]);
  } catch (error) {
    console.error('Error sending emergency notifications:', error.message || error);
  }
}

module.exports = {
  triggerEmergency,
};