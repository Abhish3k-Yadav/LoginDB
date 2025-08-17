import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { Login } from './models/Login.js';

dotenv.config();
await connectDB();

const user = process.argv[2] || 'admin';
const pass = process.argv[3] || 'Admin@123';

const existing = await Login.findOne({ f_userName: user });
if (existing) {
  console.log('User already exists');
  process.exit(0);
}
const last = await Login.findOne().sort({ f_sno: -1 });
const f_sno = last ? last.f_sno + 1 : 1;
await Login.create({ f_sno, f_userName: user, f_Pwd: pass });
console.log('Seeded user', user);
process.exit(0);
