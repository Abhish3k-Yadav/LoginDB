import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import mongoose from 'mongoose';
import { Login } from '../src/models/Login.js';
import { Employee } from '../src/models/Employee.js';

let app;

async function ensureUser() {
  if (!(await Login.findOne({ f_userName: 'admin' }))) {
    const last = await Login.findOne().sort({ f_sno: -1 });
    const f_sno = last ? last.f_sno + 1 : 1;
    await Login.create({ f_sno, f_userName: 'admin', f_Pwd: 'Admin@123' });
  }
}

async function authToken() {
  await ensureUser();
  const res = await request(app)
    .post('/api/login')
    .send({ username: 'admin', password: 'Admin@123' });
  return res.body.token;
}

describe('Email check & file upload limits', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase().catch(() => {});
    }
    app = await createApp({ connectDB });
  }, 20000);
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('returns exists true and respects excludeId', async () => {
    const token = await authToken();
    const create = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'Alpha')
      .field('email', 'alpha@example.com')
      .field('mobile', '1234567890')
      .field('designation', 'HR')
      .field('gender', 'M')
      .field('course', 'MCA');
    const id = create.body.f_Id;

    const existsRes = await request(app)
      .get('/api/employees/check-email')
      .set('Authorization', `Bearer ${token}`)
      .query({ email: 'alpha@example.com' })
      .expect(200);
    expect(existsRes.body.exists).toBe(true);

    const excludeRes = await request(app)
      .get('/api/employees/check-email')
      .set('Authorization', `Bearer ${token}`)
      .query({ email: 'alpha@example.com', excludeId: id })
      .expect(200);
    expect(excludeRes.body.exists).toBe(false);
  });

  it('rejects oversize file upload', async () => {
    const token = await authToken();
    const bigBuffer = Buffer.alloc(2 * 1024 * 1024 + 10, 0);
    const res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'BigFile')
      .field('email', 'bigfile@example.com')
      .field('mobile', '1234567890')
      .field('designation', 'HR')
      .field('gender', 'M')
      .field('course', 'MCA')
      .attach('image', bigBuffer, {
        filename: 'big.png',
        contentType: 'image/png',
      });
    expect([400, 500]).toContain(res.status);
    if (res.status === 400) {
      expect(res.body.message).toMatch(/File too large/);
    }
  });

  it('rejects invalid file type', async () => {
    const token = await authToken();
    const txtBuffer = Buffer.from('not an image');
    const res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'TxtFile')
      .field('email', 'txtfile@example.com')
      .field('mobile', '1234567890')
      .field('designation', 'HR')
      .field('gender', 'M')
      .field('course', 'MCA')
      .attach('image', txtBuffer, {
        filename: 'note.txt',
        contentType: 'text/plain',
      });
    expect([400, 500]).toContain(res.status);
    if (res.status === 400) {
      expect(res.body.message).toMatch(/Only jpg\/png allowed/i);
    }
  });
});
