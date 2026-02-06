export interface PaymentRequest {
  cardNumber: string
  expiryMonth: string
  expiryYear: string
  cvv: string
  amount: number
  simulateDecline?: boolean
}

export interface PaymentResult {
  success: boolean
  transactionId: string | null
  error: string | null
}

function isMastercardNumber(cardNumber: string): boolean {
  const cleaned = cardNumber.replace(/\s/g, "")
  if (!/^\d{16}$/.test(cleaned)) return false

  const prefix2 = parseInt(cleaned.substring(0, 2), 10)
  const prefix4 = parseInt(cleaned.substring(0, 4), 10)

  // Mastercard ranges: 51-55 or 2221-2720
  return (prefix2 >= 51 && prefix2 <= 55) || (prefix4 >= 2221 && prefix4 <= 2720)
}

function generateTransactionId(): string {
  return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
}

export function validateCardNumber(cardNumber: string): { valid: boolean; error: string | null } {
  const cleaned = cardNumber.replace(/\s/g, "")

  if (!cleaned) {
    return { valid: false, error: "Card number is required" }
  }

  if (!/^\d{16}$/.test(cleaned)) {
    return { valid: false, error: "Card number must be 16 digits" }
  }

  if (!isMastercardNumber(cardNumber)) {
    return {
      valid: false,
      error: "Only Mastercard is accepted (starting with 51-55 or 2221-2720)",
    }
  }

  return { valid: true, error: null }
}

export function formatCardNumber(value: string): string {
  const cleaned = value.replace(/\D/g, "").substring(0, 16)
  const groups = cleaned.match(/.{1,4}/g)
  return groups ? groups.join(" ") : cleaned
}

export async function processPayment(request: PaymentRequest): Promise<PaymentResult> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1500))

  const cardValidation = validateCardNumber(request.cardNumber)
  if (!cardValidation.valid) {
    return {
      success: false,
      transactionId: null,
      error: cardValidation.error,
    }
  }

  if (request.simulateDecline) {
    return {
      success: false,
      transactionId: null,
      error: "Payment declined by issuer. Please try another card.",
    }
  }

  return {
    success: true,
    transactionId: generateTransactionId(),
    error: null,
  }
}
