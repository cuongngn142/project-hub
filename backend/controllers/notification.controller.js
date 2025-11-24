import Notification from "../models/notification.model.js";

// Tạo notification mới
export const createNotification = async (req, res) => {
  try {
    const { taskId, userId, message } = req.body;
    if (!taskId || !userId || !message) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const notif = await Notification.create({ taskId, userId, message });
    res.status(201).json(notif);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Lấy notification chưa đọc của user
export const getUserNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await Notification.find({ userId, read: false })
      .sort({ createdAt: -1 })
      .populate("taskId", "title status");

    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Đánh dấu notification là đã đọc
export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notif = await Notification.findByIdAndUpdate(
      id,
      { read: true },
      { new: true }
    );
    if (!notif)
      return res.status(404).json({ message: "Notification not found" });
    res.json(notif);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
