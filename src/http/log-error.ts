// In production this would be your logger.
export function logError(requestId: string, error: unknown): void {
  console.error({ requestId, error });
}
