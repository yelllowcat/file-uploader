import { prisma } from "../lib/prisma.js";
import cloudinary from "../config/cloudinary.js";


async function uploadFile(req, res, next) {
    try {
        const authorId = req.user.id;
        const folderId = parseInt(req.params.id) || 1;
        const file = req.file;

        const savedFile = await prisma.file.create({
            data: {
                name: file.originalname,
                url: file.path,
                publicId: file.filename,
                resourceType: file.resource_type || "raw",
                mimeType: file.mimetype,
                size: file.size,

                author: {
                    connect: { id: authorId },
                },

                folder: {
                    connectOrCreate: {
                        where: { id: folderId },
                        create: {
                            name: "Default Folder",
                            author: {
                                connect: { id: authorId },
                            },
                        },
                    },
                },
            },
        });

        res.redirect(`/file/${savedFile.id}`);
    } catch (err) {
        next(err);
    }
}


async function getFile(req, res, next) {
    const file = await prisma.file.findUnique({
        where: {
            id: parseInt(req.params.id),
        },
    });

    const downloadUrl = `/file/download/${file.id}`;

    res.render("file", {
        file: {
            ...file,
            downloadUrl,
        },
    });
}

async function deleteFile(req, res, next) {
    try {
        const file = await prisma.file.findUnique({
            where: { id: parseInt(req.params.id) },
        });

        await cloudinary.uploader.destroy(file.publicId, {
            resource_type: file.resourceType,
        });

        await prisma.file.delete({
            where: { id: file.id },
        });

        res.redirect("/files");
    } catch (error) {
        next(error);
    }
}


async function downloadFile(req, res, next) {
    try {
        const file = await prisma.file.findUnique({
            where: {
                id: parseInt(req.params.id),
            },
        });

        const response = await fetch(file.url);

        if (!response.ok) {
            throw new Error('Failed to fetch file from Cloudinary');
        }

        res.setHeader('Content-Disposition', `attachment; filename="${file.name}"`);
        res.setHeader('Content-Type', file.mimeType);

        const reader = response.body.getReader();
        const pump = async () => {
            const { done, value } = await reader.read();
            if (done) {
                res.end();
                return;
            }
            res.write(Buffer.from(value));
            return pump();
        };
        await pump();
    } catch (error) {
        next(error);
    }
}

export default {
    uploadFile,
    getFile,
    deleteFile,
    downloadFile,
};