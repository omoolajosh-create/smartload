import { Router, Request, Response } from "express";
import { initializePaystackPayment, verifyPaystackPayment } from "./paystackApi";
import {
  buyAirtime,
  buyData,
  buyElectricity,
  buyWaecPins,
  buyJambPins,
  buyCableSubscription,
} from "./vtpassApi";
import * as db from "../db";

const router = Router();

// Paystack Routes
router.post("/paystack/initialize", async (req: Request, res: Response) => {
  try {
    const { amount, email, userId } = req.body;

    if (!amount || !email || !userId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const reference = `PAY-${userId}-${Date.now()}`;
    const result = await initializePaystackPayment(email, amount, reference);

    if (result.status && result.data) {
      // Create pending transaction
      await db.createTransaction({
        userId,
        type: "wallet_funding",
        amount: (amount / 100).toString(),
        reference,
        status: "pending",
      });

      return res.json(result.data);
    }

    return res.status(400).json({ error: result.message });
  } catch (error) {
    console.error("Paystack initialize error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/paystack/verify", async (req: Request, res: Response) => {
  try {
    const { reference } = req.body;

    if (!reference) {
      return res.status(400).json({ error: "Missing reference" });
    }

    const result = await verifyPaystackPayment(reference);

    if (result.status && result.data) {
      const { amount, customer } = result.data;
      const userId = parseInt(reference.split("-")[1]);

      // Update transaction status
      const transaction = await db.getTransaction(parseInt(reference.split("-")[2]));
      if (transaction) {
        await db.updateTransactionStatus(transaction.id, "success");

        // Update wallet balance
        const wallet = await db.getOrCreateWallet(userId);
        const newBalance = (parseFloat(wallet.balance) + amount / 100).toString();
        await db.updateWalletBalance(userId, newBalance);
      }

      return res.json({ success: true, message: "Payment verified" });
    }

    return res.status(400).json({ error: result.message });
  } catch (error) {
    console.error("Paystack verify error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// VTPass Routes
router.post("/vtpass/airtime", async (req: Request, res: Response) => {
  try {
    const { network, phone, amount } = req.body;

    if (!network || !phone || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await buyAirtime(network, phone, amount);
    return res.json(result);
  } catch (error) {
    console.error("VTPass airtime error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/vtpass/data", async (req: Request, res: Response) => {
  try {
    const { network, planId, amount } = req.body;

    if (!network || !planId || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await buyData(network, planId, amount);
    return res.json(result);
  } catch (error) {
    console.error("VTPass data error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/vtpass/electricity", async (req: Request, res: Response) => {
  try {
    const { provider, meterNumber, amount } = req.body;

    if (!provider || !meterNumber || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await buyElectricity(provider, meterNumber, amount);
    return res.json(result);
  } catch (error) {
    console.error("VTPass electricity error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/vtpass/waec", async (req: Request, res: Response) => {
  try {
    const { quantity, amount } = req.body;

    if (!quantity || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await buyWaecPins(quantity, amount);
    return res.json(result);
  } catch (error) {
    console.error("VTPass WAEC error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/vtpass/jamb", async (req: Request, res: Response) => {
  try {
    const { pinType, quantity, amount } = req.body;

    if (!pinType || !quantity || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await buyJambPins(pinType, quantity, amount);
    return res.json(result);
  } catch (error) {
    console.error("VTPass JAMB error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/vtpass/cable", async (req: Request, res: Response) => {
  try {
    const { provider, packageId, smartCardNumber, amount } = req.body;

    if (!provider || !packageId || !smartCardNumber || !amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await buyCableSubscription(
      provider,
      packageId,
      smartCardNumber,
      amount
    );
    return res.json(result);
  } catch (error) {
    console.error("VTPass cable error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
