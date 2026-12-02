import { MongoClient, Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _salonbookMongoClient: MongoClient | undefined;
}

export function getMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (!global._salonbookMongoClient) {
    global._salonbookMongoClient = new MongoClient(uri);
  }

  return global._salonbookMongoClient;
}

export function getDatabase(): Db {
  return getMongoClient().db();
}
