import type { HttpStatusCode } from "@repo/types";

/** An error whose message is safe to show the client. Anything else becomes a generic 500. */
export class AppError extends Error {
  public readonly isOperational = true;
  constructor(
    message: string,
    /** Use `HttpStatus.*`, never a bare number. */
    public readonly statusCode: HttpStatusCode,
    /** Machine-readable reason the web app can switch on, e.g. "locked". */
    public readonly code?: string,
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}
