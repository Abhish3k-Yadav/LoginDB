import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    f_Id: { type: Number, unique: true, index: true },
    f_Image: { type: String },
    f_Name: { type: String, required: true, trim: true },
    f_Email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: /[^@ \t\r\n]+@[^@ \t\r\n]+\.[^@ \t\r\n]+/,
    },
    f_Mobile: { type: String, required: true, match: /^[0-9]{7,15}$/ },
    f_Designation: {
      type: String,
      enum: ['HR', 'Manager', 'Sales'],
      required: true,
    },
    f_Gender: { type: String, enum: ['M', 'F'], required: true },
    f_Course: { type: [String], enum: ['MCA', 'BCA', 'BSC'], required: true },
    f_IsActive: { type: Boolean, default: true },
    f_CreateDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

import { getNextSequence } from './Counter.js';
employeeSchema.pre('save', async function (next) {
  if (this.isNew && (this.f_Id === undefined || this.f_Id === null)) {
    this.f_Id = await getNextSequence('employee');
  }
  next();
});

export const Employee = mongoose.model('t_employee', employeeSchema);
