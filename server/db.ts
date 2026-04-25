import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, wallets, transactions, transactionLogs, InsertWallet, InsertTransaction, InsertTransactionLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Wallet operations
export async function getOrCreateWallet(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1);
  if (existing.length > 0) return existing[0];

  const newWallet: InsertWallet = { userId, balance: "0" };
  await db.insert(wallets).values(newWallet);
  return await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1).then(r => r[0]);
}

export async function getWalletBalance(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const wallet = await db.select().from(wallets).where(eq(wallets.userId, userId)).limit(1);
  return wallet.length > 0 ? wallet[0].balance : "0";
}

export async function updateWalletBalance(userId: number, newBalance: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(wallets).set({ balance: newBalance, updatedAt: new Date() }).where(eq(wallets.userId, userId));
}

// Transaction operations
export async function createTransaction(data: InsertTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(transactions).values(data);
  return result;
}

export async function getTransaction(transactionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(transactions).where(eq(transactions.id, transactionId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateTransactionStatus(transactionId: number, status: "pending" | "success" | "failed") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(transactions).set({ status, updatedAt: new Date() }).where(eq(transactions.id, transactionId));
}

export async function getUserTransactions(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.createdAt)).limit(limit);
}

export async function getAllTransactions(limit = 100) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.select().from(transactions).orderBy(desc(transactions.createdAt)).limit(limit);
}

// Transaction logs for real-time updates
export async function createTransactionLog(data: InsertTransactionLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(transactionLogs).values(data);
}

export async function getTransactionLogs(transactionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.select().from(transactionLogs).where(eq(transactionLogs.transactionId, transactionId)).orderBy(desc(transactionLogs.createdAt));
}

// Admin operations
export async function getAllUsers(limit = 100) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.select().from(users).limit(limit);
}

export async function getTotalRevenue() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(transactions).where(eq(transactions.status, "success"));
  const total = result.reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
  return total.toFixed(2);
}
