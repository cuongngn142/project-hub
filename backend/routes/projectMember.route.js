import express from "express";
import {
  addMember,
  removeMember,
  getMembers,
  getUserProjects,
  updateRole,
} from "../controllers/projectMember.controller.js";
import authenticateToken from "../middlewares/authenticateToken.js";
import authorizeProjectRole from "../middlewares/authorizeProjectRole.js";

const router = express.Router();

router.post("/", authenticateToken, authorizeProjectRole("leader"), addMember);
router.delete(
  "/:projectId/:userId",
  authenticateToken,
  authorizeProjectRole("leader"),
  removeMember
);
router.get("/project/:projectId", authenticateToken, getMembers);
router.get("/user/:userId", authenticateToken, getUserProjects);
router.put(
  "/:projectId/:userId/role",
  authenticateToken,
  authorizeProjectRole("leader"),
  updateRole
);

export default router;
