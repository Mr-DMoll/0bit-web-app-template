import type { Role, UserStatus } from "@repo/types";

declare global {
  namespace Express {
    interface Request {
      /** Set by `loadSession` when a valid session cookie is present. */
      auth?: {
        sessionId: string;
        user: {
          id:     string;
          role:   Role;
          status: UserStatus;
        };
      };
    }
  }
}

export {};
