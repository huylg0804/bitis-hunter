require('dotenv').config();

const { createServices } = require('./src/pipeline');

async function start() {
  try {
    console.info('Starting Edge AI Stroke Detection Backend...');

    const services = await createServices();

    console.info('All services initialized successfully');
    console.info('Backend ready to process sensor data');

    // Graceful shutdown
    process.on('SIGINT', () => {
      console.info('Received SIGINT, shutting down gracefully...');
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.info('Received SIGTERM, shutting down gracefully...');
      process.exit(0);
    });

  } catch (error) {
    console.error('Startup failed:', error.message || error);
    process.exit(1);
  }
}

start();
