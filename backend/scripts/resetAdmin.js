// Utility script: reset (delete + recreate) admin user with hashed password
import dotenv from 'dotenv';
import { connectDB } from '../src/config/db.js';
import { Login } from '../src/models/Login.js';

dotenv.config();
await connectDB();

const username = process.argv[2] || 'admin';
const password = process.argv[3] || 'Admin@123';

const existing = await Login.findOne({ f_userName: username });
if (existing) {
  await Login.deleteOne({ _id: existing._id });
  console.log('Removed existing user');
}

const last = await Login.findOne().sort({ f_sno: -1 });
const f_sno = last ? last.f_sno + 1 : 1;
await Login.create({ f_sno, f_userName: username, f_Pwd: password });
console.log('Recreated admin user with hashed password');
process.exit(0);
