import express from "express";
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTasksByUser,
  updateTaskStatus,
} from "../controllers/task.controller.js";
import authenticateToken from "../middlewares/authenticateToken.js";
import authorizeProjectRole from "../middlewares/authorizeProjectRole.js";
const router = express.Router();

router.get("/", authenticateToken, getAllTasks);
router.get("/:id", authenticateToken, getTaskById);
router.post("/", authenticateToken, authorizeProjectRole("leader"), createTask);
router.put(
  "/:id",
  authenticateToken,
  authorizeProjectRole("leader"),
  updateTask
);
router.delete(
  "/:id",
  authenticateToken,
  authorizeProjectRole("leader"),
  deleteTask
);
router.get("/user/:userId", authenticateToken, getTasksByUser);
router.put("/:id/status", authenticateToken, updateTaskStatus);

export default router;
