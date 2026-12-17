/**
 * HTTP status codes by name. Use these everywhere (API, web, tests) instead of
 * bare numbers: `res.status(HttpStatus.NOT_FOUND)`, not `res.status(404)`.
 * Add a code here first if you need one that is missing.
 */
export const HttpStatus = {
  // 2xx success
  OK:                    200,
  CREATED:               201,
  ACCEPTED:              202,
  NO_CONTENT:            204,
  // 3xx redirects
  FOUND:                 302,
  SEE_OTHER:             303,
  TEMPORARY_REDIRECT:    307,
  // 4xx client errors
  BAD_REQUEST:           400,
  UNAUTHORIZED:          401,
  FORBIDDEN:             403,
  NOT_FOUND:             404,
  CONFLICT:              409,
  GONE:                  410,
  PAYLOAD_TOO_LARGE:     413,
  UNPROCESSABLE_CONTENT: 422,
  TOO_MANY_REQUESTS:     429,
  // 5xx server errors
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE:   503,
} as const;

export type HttpStatusCode = (typeof HttpStatus)[keyof typeof HttpStatus];

/** True for 4xx codes. */
export const isClientError = (status: number): boolean =>
  status >= HttpStatus.BAD_REQUEST && status < HttpStatus.INTERNAL_SERVER_ERROR;
