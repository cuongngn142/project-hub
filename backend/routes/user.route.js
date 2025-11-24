import express from "express";
import { register, login } from "../controllers/user.controller.js";
import authenticateToken from "../middlewares/authenticateToken.js";
import authorizeProjectRole from "../middlewares/authorizeProjectRole.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

export default router;
