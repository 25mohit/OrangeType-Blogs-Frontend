import mongoose from "mongoose";

declare global {
  // eslint-disable-next-line no-var
  var orangeTypeMongoose: { connection: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

const cached = global.orangeTypeMongoose ?? { connection: null, promise: null };
global.orangeTypeMongoose = cached;

export async function connectDatabase() {
  if (cached.connection) return cached.connection;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");

  cached.promise ??= mongoose.connect(uri, {
    bufferCommands: false,
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 10_000
  });

  try {
    cached.connection = await cached.promise;
    return cached.connection;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
