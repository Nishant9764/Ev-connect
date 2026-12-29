export class AppError extends Error {
  constructor(public status: number, message: string, public code = "error",
    public fields?: Record<string, string>) {
    super(message);
  }
}
