import { prisma } from "../lib/prisma.js";

const createFolder = async function (req, res) {
    const authorId = req.user.id;
    const { name } = req.body;
    const folder = await prisma.folder.create({
        data: {
            name,
            author: {
                connect: {
                    id: authorId,
                },
            },
        },
    });
    res.json(folder);
}

const createChildFolder = async function (req, res) {
    const authorId = req.user.id;
    const { name } = req.body;
    const folder = await prisma.folder.create({
        data: {
            name,
            author: {
                connect: {
                    id: authorId,
                },
            },
            parent: {
                connect: {
                    id: parseInt(req.params.id),
                },
            },
        },
    });
    res.json(folder);
}

const getAllFolders = async function (userId) {
    const folders = await prisma.folder.findMany({
        where: {
            authorId: userId,
        },
        include: {
            files: true,
            children: true,
        },
    });
    return folders;
}

const getFolder = async function (req, res) {
    const isEditing = req.query.edit === 'true';
    const folder = await prisma.folder.findUnique({
        where: {
            id: parseInt(req.params.id),
        },
        include: {
            files: true,
            children: true,
        },
    });
    res.render("folder", { folder, isEditing });
}

const getFolderById = async function (id) {
    const folder = await prisma.folder.findUnique({
        where: {
            id: parseInt(id),
        },
        include: {
            files: true,
            children: true,
        },
    });
    return folder;
}

const getRootFolder = async function (userId) {
    const folder = await prisma.folder.findFirst({
        where: {
            authorId: userId,
            parent: null,
            name: "Root",
        },
        include: {
            files: true,
            children: true,
        },
    });
    console.log("root folder")
    console.log(folder.children);
    return folder;
}

const updateFolder = async function (req, res) {
    const { name } = req.body;
    const folder = await prisma.folder.update({
        where: {
            id: parseInt(req.params.id),
        },
        data: {
            name,
        },
    });
    res.json(folder);
}

const renameFolder = async function (req, res) {
    const { name } = req.body;
    await prisma.folder.update({
        where: {
            id: parseInt(req.params.id),
        },
        data: {
            name,
        },
    });
    res.redirect(`/folder/${req.params.id}`);
}

const deleteFolder = async function (req, res) {
    const folder = await prisma.folder.delete({
        where: {
            id: parseInt(req.params.id),
        },
    });
    res.json(folder);
}

export default {
    createFolder,
    createChildFolder,
    getAllFolders,
    getFolder,
    updateFolder,
    renameFolder,
    deleteFolder,
    getFolderById,
    getRootFolder
};
