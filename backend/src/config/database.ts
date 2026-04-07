import mongoose from "mongoose";
import { logger } from "../utils/logger";

export class Database {
  static async connect(uri: string): Promise<void> {
    mongoose.set("strictQuery", true);
    await mongoose.connect(uri);
    logger.info("mongodb_connected", { db: mongoose.connection.name });
  }

  static async disconnect(): Promise<void> {
    await mongoose.disconnect();
  }
}
