import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import mongoose from 'mongoose';
import { Login } from '../src/models/Login.js';

let app;

async function ensureUser() {
  const last = await Login.findOne().sort({ f_sno: -1 });
  const f_sno = last ? last.f_sno + 1 : 1;
  if (!(await Login.findOne({ f_userName: 'admin' }))) {
    await Login.create({ f_sno, f_userName: 'admin', f_Pwd: 'Admin@123' });
  }
}

async function loginAndGetToken() {
  await ensureUser();
  const res = await request(app)
    .post('/api/login')
    .send({ username: 'admin', password: 'Admin@123' });
  return res.body.token;
}

describe('Employee CRUD', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase().catch(() => {});
    }
    app = await createApp({ connectDB });
  }, 20000);
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('creates, lists, updates, toggles, and deletes employee', async () => {
    const token = await loginAndGetToken();
    let res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'John Doe')
      .field('email', 'john@example.com')
      .field('mobile', '1234567890')
      .field('designation', 'HR')
      .field('gender', 'M')
      .field('course', 'MCA')
      .expect(201);
    const id = res.body.f_Id;
    expect(id).toBeDefined();

    await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'Jane')
      .field('email', 'john@example.com')
      .field('mobile', '1234567891')
      .field('designation', 'HR')
      .field('gender', 'F')
      .field('course', 'BCA')
      .expect(400);

    res = await request(app)
      .get('/api/employees?page=1&limit=5')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.items.length).toBe(1);
    expect(res.body.totalCount).toBe(1);

    await request(app)
      .put(`/api/employees/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'John Updated')
      .expect(200);

    res = await request(app)
      .patch(`/api/employees/${id}/active`)
      .set('Authorization', `Bearer ${token}`)
      .send({})
      .expect(200);
    expect(res.body.f_IsActive).toBe(false);

    await request(app)
      .delete(`/api/employees/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  it('rejects invalid email format on create', async () => {
    const token = await loginAndGetToken();
    await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'Bad Email')
      .field('email', 'not-an-email')
      .field('mobile', '1234567890')
      .field('designation', 'HR')
      .field('gender', 'M')
      .field('course', 'MCA')
      .expect(400);
  });

  it('rejects duplicate email on update', async () => {
    const token = await loginAndGetToken();
    const first = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'Emp1')
      .field('email', 'dup1@example.com')
      .field('mobile', '1234567890')
      .field('designation', 'HR')
      .field('gender', 'M')
      .field('course', 'MCA');
    const second = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .field('name', 'Emp2')
      .field('email', 'dup2@example.com')
      .field('mobile', '1234567891')
      .field('designation', 'HR')
      .field('gender', 'F')
      .field('course', 'BCA');
    const secondId = second.body.f_Id;
    await request(app)
      .put(`/api/employees/${secondId}`)
      .set('Authorization', `Bearer ${token}`)
      .field('email', 'dup1@example.com')
      .expect(400);
  });
});
