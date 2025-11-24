import express, { json } from "express";
import dotenv from "dotenv";
import { connectDB } from "./configs/db.js";
import cors from "cors";
import userRoutes from "./routes/user.route.js";
import projectRoutes from "./routes/project.route.js";
import projectMemberRoutes from "./routes/projectMember.route.js";
import taskRoutes from "./routes/task.route.js";
import notificationRoutes from "./routes/notification.route.js";

dotenv.config();
connectDB();
const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/project-members", projectMemberRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
