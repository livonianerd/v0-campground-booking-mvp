// Helper function to generate unique reservation IDs
export function generateReservationId(): string {
  return `RES-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}
