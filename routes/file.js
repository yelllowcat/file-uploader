import { Router } from "express";
import fileController from "../controllers/fileController.js";
import upload from "../config/multer.js";

const router = Router();

//router.get("/", fileController.getAllFiles);

router.get("/:id", fileController.getFile);

router.get("/download/:id", fileController.downloadFile);

router.post("/:id", upload.single("file"), fileController.uploadFile);


//router.put("/:id", fileController.updateFile);

router.delete("/:id", fileController.deleteFile);

export default router;