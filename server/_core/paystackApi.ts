/**
 * Paystack API integration for wallet funding
 */

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || "sk_test_demo_key";
const PAYSTACK_BASE_URL = "https://api.paystack.co";

export interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: {
    reference: string;
    amount: number;
    status: string;
    customer: {
      email: string;
    };
    metadata?: Record<string, unknown>;
  };
}

export async function initializePaystackPayment(
  email: string,
  amount: number,
  reference: string
): Promise<PaystackInitializeResponse> {
  try {
    const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
      body: JSON.stringify({
        email,
        amount,
        reference,
        metadata: {
          type: "wallet_funding",
        },
      }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Paystack initialization error:", error);
    return {
      status: false,
      message: "Failed to initialize payment",
    };
  }
}

export async function verifyPaystackPayment(
  reference: string
): Promise<PaystackVerifyResponse> {
  try {
    const response = await fetch(
      `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Paystack verification error:", error);
    return {
      status: false,
      message: "Failed to verify payment",
    };
  }
}
