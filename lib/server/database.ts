import mongoose from "mongoose";

declare global {
  // eslint-disable-next-line no-var
  var orangeTypeMongoose: {
    connection: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
    lastValidatedAt: number;
  } | undefined;
}

const cached = global.orangeTypeMongoose ?? { connection: null, promise: null, lastValidatedAt: 0 };
global.orangeTypeMongoose = cached;

const CONNECTION_HEALTH_TTL_MS = 30_000;

async function openHealthyConnection(uri: string) {
  const connection = cached.connection;
  const isConnected = connection?.connection.readyState === 1;
  const wasRecentlyValidated = Date.now() - cached.lastValidatedAt < CONNECTION_HEALTH_TTL_MS;

  if (connection && isConnected && wasRecentlyValidated) return connection;

  if (connection && isConnected) {
    try {
      await connection.connection.db?.admin().ping();
      cached.lastValidatedAt = Date.now();
      return connection;
    } catch (error) {
      console.warn("Cached MongoDB connection failed its health check; reconnecting", {
        name: error instanceof Error ? error.name : "UnknownError",
        code: typeof error === "object" && error && "code" in error ? String(error.code) : undefined
      });
    }
  }

  cached.connection = null;
  cached.lastValidatedAt = 0;

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect().catch(() => undefined);
  }

  const nextConnection = await mongoose.connect(uri, {
    bufferCommands: false,
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 120_000,
    connectTimeoutMS: 10_000,
    serverSelectionTimeoutMS: 10_000,
    retryReads: true,
    retryWrites: true
  });
  await nextConnection.connection.db?.admin().ping();
  cached.connection = nextConnection;
  cached.lastValidatedAt = Date.now();
  return nextConnection;
}

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");

  cached.promise ??= openHealthyConnection(uri);

  try {
    return await cached.promise;
  } catch (error) {
    cached.connection = null;
    cached.lastValidatedAt = 0;
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect().catch(() => undefined);
    }
    throw error;
  } finally {
    cached.promise = null;
  }
}
