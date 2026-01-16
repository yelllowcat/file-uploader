import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "./cloudinary.js";


function sanitizeFilename(filename) {
    return filename
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9.-]/g, "");
}

function generateUniqueName(originalName) {
    const ext = originalName.substring(originalName.lastIndexOf("."));
    const base = originalName.substring(0, originalName.lastIndexOf("."));

    const safeBase = sanitizeFilename(base);
    const timestamp = Date.now();

    return `${safeBase}-${timestamp}${ext}`;
}

const storage = new CloudinaryStorage({
    cloudinary,
    params: (req, file) => {
        const uniqueName = generateUniqueName(file.originalname);

        return {
            folder: "uploads",
            resource_type: "raw",
            public_id: uniqueName,
        };
    },
});


const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});

export default upload;