import { describe, expect, it } from "vitest";
import { PERMISSIONS as P, ROLE_PERMISSIONS, Role, UserStatus } from "@repo/types";
import { can } from "../src/modules/identity/permission.service.js";

const actor = (role: Role, status: UserStatus = UserStatus.ACTIVE) => ({ id: "x", role, status });

describe("can()", () => {
  it("only the Super Admin manages Admins", () => {
    expect(can(actor(Role.SUPER_ADMIN), P.ADMIN_MANAGE)).toBe(true);
    for (const r of [Role.ADMIN, Role.MANAGER, Role.USER]) expect(can(actor(r), P.ADMIN_MANAGE)).toBe(false);
  });

  it("the Super Admin can do nothing but manage Admins and read the activity log", () => {
    expect([...ROLE_PERMISSIONS[Role.SUPER_ADMIN]].sort()).toEqual([P.ACTIVITY_VIEW, P.ADMIN_MANAGE].sort());
  });

  it("only Admins manage Managers and end users", () => {
    for (const p of [P.MANAGER_MANAGE, P.USER_MANAGE, P.SETTINGS_EDIT]) {
      expect(can(actor(Role.ADMIN), p)).toBe(true);
      expect(can(actor(Role.MANAGER), p)).toBe(false);
      expect(can(actor(Role.SUPER_ADMIN), p)).toBe(false);
    }
  });

  it("Managers assist: they can view users and prepare content, not publish", () => {
    expect(can(actor(Role.MANAGER), P.USER_VIEW)).toBe(true);
    expect(can(actor(Role.MANAGER), P.CONTENT_EDIT)).toBe(true);
    expect(can(actor(Role.MANAGER), P.CONTENT_PUBLISH)).toBe(false);
  });

  it("Manager permissions are a subset of Admin permissions", () => {
    for (const p of ROLE_PERMISSIONS[Role.MANAGER]) expect(ROLE_PERMISSIONS[Role.ADMIN]).toContain(p);
  });

  it("end users only edit their own profile", () => {
    expect(ROLE_PERMISSIONS[Role.USER]).toEqual([P.OWN_PROFILE_EDIT]);
  });

  it("inactive or missing actors can do nothing", () => {
    expect(can(actor(Role.ADMIN, UserStatus.DEACTIVATED), P.USER_VIEW)).toBe(false);
    expect(can(actor(Role.ADMIN, UserStatus.INVITED), P.USER_VIEW)).toBe(false);
    expect(can(null, P.USER_VIEW)).toBe(false);
  });
});
