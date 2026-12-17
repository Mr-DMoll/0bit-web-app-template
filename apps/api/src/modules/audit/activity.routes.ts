import { Router } from "express";
import { z } from "zod";
import { PERMISSIONS } from "@repo/types";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { listAudit } from "./audit.service.js";

const router = Router();
router.use(requirePermission(PERMISSIONS.ACTIVITY_VIEW));

const query = z.object({
  take:    z.coerce.number().int().min(1).max(100).default(50),
  cursor:  z.string().uuid().optional(),
  action:  z.string().max(60).optional(),
  actorId: z.string().uuid().optional(),
});

router.get("/", catchAsync(async (req, res) => {
  res.json(await listAudit(query.parse(req.query)));
}));

export default router;
