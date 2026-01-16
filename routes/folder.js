import { Router } from "express";
import folderController from "../controllers/folderController.js";

const router = Router();

router.get("/", folderController.getAllFolders);

router.get("/:id", folderController.getFolder);

router.post("/:id", folderController.createChildFolder);

router.post("/", folderController.createFolder);

router.post("/:id/rename", folderController.renameFolder);

router.put("/:id", folderController.updateFolder);

router.delete("/:id", folderController.deleteFolder);

export default router;