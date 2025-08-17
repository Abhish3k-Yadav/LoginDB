import mongoose from 'mongoose';

// Optional query logging (set MONGOOSE_DEBUG=true in .env)
if (process.env.MONGOOSE_DEBUG === 'true') {
  mongoose.set('debug', (coll, method, query, doc) => {
    console.log(
      `Mongoose: ${coll}.${method} ->`,
      JSON.stringify(query),
      doc ? JSON.stringify(doc) : ''
    );
  });
}

export async function connectDB() {
  const defaultUri = 'mongodb://localhost:27017/employee_admin';
  const uri = process.env.MONGO_URI?.trim() || defaultUri;
  try {
    await mongoose.connect(uri, { autoIndex: true });
    console.log('MongoDB connected to', uri);
    const dbName = mongoose.connection.name;
    console.log('Using database:', dbName);
  } catch (err) {
    console.error('MongoDB connection error', err.message);
    if (process.env.NODE_ENV === 'test') {
      // Let tests fail instead of exiting the process
      throw err;
    }
    process.exit(1);
  }
}
