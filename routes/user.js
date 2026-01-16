import { Router } from "express";
import userController from "../controllers/userController.js";
const router = Router();

router.get("/", userController.getAllUsers);

router.get("/:id", userController.getUser);

router.post("/login", userController.loginUser);

router.post("/logout", userController.logout);

router.post("/", userController.registerUser);

router.put("/:id", userController.updateUser);

router.delete("/:id", userController.deleteUser);

export default router;