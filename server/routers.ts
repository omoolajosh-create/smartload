import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  wallet: router({
    getBalance: protectedProcedure.query(async ({ ctx }) => {
      const wallet = await db.getOrCreateWallet(ctx.user.id);
      return { balance: wallet.balance };
    }),
    getOrCreate: protectedProcedure.mutation(async ({ ctx }) => {
      return await db.getOrCreateWallet(ctx.user.id);
    }),
  }),

  transactions: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTransactions(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        type: z.enum(["airtime", "data", "electricity", "waec", "jamb", "cable", "wallet_funding"]),
        provider: z.string().optional(),
        amount: z.string(),
        reference: z.string().optional(),
        metadata: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createTransaction({
          userId: ctx.user.id,
          type: input.type,
          provider: input.provider,
          amount: input.amount,
          reference: input.reference,
          metadata: input.metadata,
          status: "pending",
        });
      }),
    updateStatus: protectedProcedure
      .input(z.object({
        transactionId: z.number(),
        status: z.enum(["pending", "success", "failed"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateTransactionStatus(input.transactionId, input.status);
        return { success: true };
      }),
  }),

  admin: router({
    getAllUsers: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return await db.getAllUsers();
    }),
    getAllTransactions: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return await db.getAllTransactions();
    }),
    getTotalRevenue: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new Error("Unauthorized");
      return await db.getTotalRevenue();
    }),
  }),
});

export type AppRouter = typeof appRouter;
