const crypto = require("crypto");

function getRazorpayConfig() {
  const keyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();
  const webhookSecret = String(process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  return {
    keyId,
    keySecret,
    webhookSecret,
    enabled: Boolean(keyId && keySecret),
    isTestMode: keyId.startsWith("rzp_test_")
  };
}

function safeHexEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyRazorpayPaymentSignature({ razorpayOrderId, razorpayPaymentId, signature, keySecret }) {
  if (!keySecret || !razorpayOrderId || !razorpayPaymentId || !signature) return false;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  return safeHexEqual(expected, signature);
}

function verifyRazorpayWebhookSignature({ rawBody, signature, webhookSecret }) {
  if (!webhookSecret || !rawBody || !signature) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return safeHexEqual(expected, signature);
}

/**
 * PaymentProvider registry:
 *  - cod: always enabled
 *  - razorpay: enabled only when RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set
 *  - test_only: STRICTLY disabled when NODE_ENV === "production"
 */
function getAvailableProviders() {
  const rzp = getRazorpayConfig();
  const isProd = process.env.NODE_ENV === "production";
  return {
    cod: {
      id: "cod",
      label: "Cash on Delivery",
      enabled: true
    },
    razorpay: {
      id: "razorpay",
      label: rzp.isTestMode ? "Razorpay (Test Mode)" : "Razorpay",
      enabled: rzp.enabled,
      keyId: rzp.enabled ? rzp.keyId : null,
      testMode: rzp.isTestMode
    },
    test_only: {
      id: "test_only",
      label: "TEST ONLY (Development Placeholder)",
      enabled: !isProd
    }
  };
}

async function createRazorpayOrder({ amountPaise, receipt, currency = "INR" }) {
  const rzp = getRazorpayConfig();
  if (!rzp.enabled) {
    const err = new Error("Razorpay is not configured on this server.");
    err.status = 503;
    throw err;
  }

  const authHeader = Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency,
      receipt: String(receipt).slice(0, 40)
    })
  });

  if (!response.ok) {
    const err = new Error("Failed to create Razorpay order.");
    err.status = 502;
    throw err;
  }

  return response.json();
}

module.exports = {
  getRazorpayConfig,
  getAvailableProviders,
  createRazorpayOrder,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature
};
