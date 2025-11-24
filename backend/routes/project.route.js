import express from "express";
import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";
import authenticateToken from "../middlewares/authenticateToken.js";
import authorizeProjectRole from "../middlewares/authorizeProjectRole.js";
const router = express.Router();

router.get("/", authenticateToken, getAllProjects);
router.get("/:id", authenticateToken, getProjectById);
router.post("/", authenticateToken, createProject);
router.put("/:id", authenticateToken, authorizeProjectRole("leader"), updateProject);
router.delete("/:id", authenticateToken, authorizeProjectRole("leader"), deleteProject);

export default router;
