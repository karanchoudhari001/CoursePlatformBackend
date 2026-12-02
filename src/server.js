const app = require('./app');
const connectDatabase = require('./config/db');
const config = require('./config');

async function start() {
  try {
    await connectDatabase();
    app.listen(config.port, () => {
      // eslint-disable-next-line no-console
      console.log(`🚀 Server running on ${config.apiUrl} (port ${config.port})`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

start();