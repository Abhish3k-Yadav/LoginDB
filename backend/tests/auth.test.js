import request from 'supertest';
import { Login } from '../src/models/Login.js';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import mongoose from 'mongoose';

async function setup() {
  const app = await createApp({ connectDB });
  return app;
}

async function createUser(username = 'admin', password = 'Admin@123') {
  // use dynamic f_sno
  const last = await Login.findOne().sort({ f_sno: -1 });
  const f_sno = last ? last.f_sno + 1 : 1;
  await Login.create({ f_sno, f_userName: username, f_Pwd: password });
}

describe('Auth', () => {
  let app;
  beforeAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase().catch(() => {});
    }
    app = await setup();
  }, 20000);
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('logs in successfully', async () => {
    await createUser();
    const res = await request(app)
      .post('/api/login')
      .send({ username: 'admin', password: 'Admin@123' })
      .expect(200);
    expect(res.body.token).toBeDefined();
  });

  it('rejects invalid password', async () => {
    await createUser('user2', 'Pass@123');
    await request(app)
      .post('/api/login')
      .send({ username: 'user2', password: 'wrong' })
      .expect(401);
  });
});
