// Mirrors the Prisma enums in packages/database/prisma/schema.prisma.
// Same shape as Prisma's generated enums (const object + string union), so
// values pass between the two without casts. Kept here so the web app can
// use them without importing the database package.

export const Role = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN:       "ADMIN",
  MANAGER:     "MANAGER", // an Admin's assistant: a subset of Admin permissions
  USER:        "USER",    // the product's end user (label in app.ts)
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const UserStatus = {
  INVITED:     "INVITED",
  ACTIVE:      "ACTIVE",
  DEACTIVATED: "DEACTIVATED",
} as const;
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];
