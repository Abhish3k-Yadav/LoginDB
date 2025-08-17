import mongoose from 'mongoose';

const loginSchema = new mongoose.Schema(
  {
    f_sno: { type: Number, unique: true, index: true },
    f_userName: { type: String, required: true, unique: true, trim: true },
    f_Pwd: { type: String, required: true },
  },
  { timestamps: true }
);

loginSchema.pre('save', async function (next) {
  if (!this.isModified('f_Pwd')) return next();
  const bcrypt = (await import('bcryptjs')).default;
  const salt = await bcrypt.genSalt(10);
  this.f_Pwd = await bcrypt.hash(this.f_Pwd, salt);
  next();
});

loginSchema.methods.comparePassword = async function (candidate) {
  const bcrypt = (await import('bcryptjs')).default;
  return bcrypt.compare(candidate, this.f_Pwd);
};

export const Login = mongoose.model('t_login', loginSchema);
