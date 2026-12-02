import { MongoClient, Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _salonbookMongoClient: MongoClient | undefined;
  // eslint-disable-next-line no-var
  var _salonbookMongoPromise: Promise<MongoClient> | undefined;
}

export function getMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (!global._salonbookMongoClient) {
    global._salonbookMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
  }

  return global._salonbookMongoClient;
}

export async function connectMongo(): Promise<MongoClient> {
  const client = getMongoClient();

  if (!global._salonbookMongoPromise) {
    global._salonbookMongoPromise = client.connect().catch((err) => {
      global._salonbookMongoPromise = undefined;
      throw err;
    });
  }

  return global._salonbookMongoPromise;
}

export function getDatabase(): Db {
  return getMongoClient().db();
}
