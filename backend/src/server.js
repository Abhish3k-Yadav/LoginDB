import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

dotenv.config();

let app;

async function start() {
  try {
    app = await createApp({ connectDB });
    const PORT = process.env.PORT || 5000;
    if (process.env.NODE_ENV !== 'test') {
      const server = app.listen(PORT, () =>
        console.log(`Server running on port ${PORT}`)
      );
      server.on('error', (err) => console.error('[server error]', err));
    }
  } catch (err) {
    console.error('[startup error]', err);
  }
}

start();

export default app;
