import express from "express"
import { protectRoute } from "../middleware/auth_middleware.js";
import { getMessages, getUsersForSideBar } from "../controllers/message_controller.js";

const router = express.Router();

router.get("/users", protectRoute, getUsersForSideBar)

router.get("/:id", protectRoute, getMessages)


export default router;