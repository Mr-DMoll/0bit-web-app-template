import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/appError.js";
import { HttpStatus, isClientError } from "@repo/types";

export function globalErrorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(HttpStatus.BAD_REQUEST).json({
      status:  "fail",
      message: err.issues[0]?.message ?? "Invalid request",
      fields:  err.flatten().fieldErrors,
    });
  }
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ status: "fail", message: err.message, code: err.code });
  }
  // body-parser errors (bad JSON, too large) carry a status.
  const status = (err as { status?: number })?.status;
  if (status && isClientError(status)) {
    return res.status(status).json({ status: "fail", message: "Invalid request body" });
  }
  // Database unreachable: say so (503) instead of a generic error, so a
  // configuration problem is not mistaken for wrong credentials.
  const prismaCode = (err as { code?: string })?.code;
  if (prismaCode === "P1001" || prismaCode === "P1002" || prismaCode === "P2024") {
    console.error(`[error] ${req.method} ${req.path} database unreachable (${prismaCode})`);
    return res.status(HttpStatus.SERVICE_UNAVAILABLE).json({ status: "error", message: "The service is temporarily unavailable. Please try again shortly.", code: "unavailable" });
  }
  // Never leak internals; log them server-side only.
  console.error(`[error] ${req.method} ${req.path}`, err);
  return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ status: "error", message: "An unexpected error occurred" });
}
