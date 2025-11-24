import express from "express";
import {
  createNotification,
  getUserNotifications,
  markNotificationRead,
} from "../controllers/notification.controller.js";
import authenticateToken from "../middlewares/authenticateToken.js";

const router = express.Router();

// Tạo notification mới
router.post("/", authenticateToken, createNotification);

// Lấy notification chưa đọc của user
router.get("/:userId", authenticateToken, getUserNotifications);

// Đánh dấu notification đã đọc
router.put("/:id/read", authenticateToken, markNotificationRead);

export default router;
