import { prisma } from "../lib/prisma.js";
import bcrypt from "bcryptjs";
import passport from "passport";

export async function registerUser(req, res) {
    try {
        const { email, password, name } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
            },
        });
        const folder = await prisma.folder.create({
            data: {
                name: "Root",
                author: {
                    connect: {
                        id: user.id,
                    },
                },
            },
        });
        req.login(user, (err) => {
            if (err) {
                return next(err);
            }
            res.redirect("/");
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error creating user");
    }
}

export const loginUser = passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/login",
});

export async function getUser(req, res) {
    const user = await prisma.user.findUnique({
        where: {
            id: parseInt(req.params.id),
        },
    });
    res.json(user);
}

export async function getAllUsers(req, res) {
    const users = await prisma.user.findMany();
    res.json({ users });
}

export async function deleteUser(req, res) {
    const id = Number(req.params.id);
    try {
        await prisma.user.delete({
            where: {
                id,
            },
        });
        res.status(202).send();
    } catch (err) {
        if (err) {
            return res.status(404).json({ error: "User not found" });
        }
        throw err;
    }
}

export async function updateUser(req, res) {
    const { email, name } = req.body;
    const { id } = req.params;
    const updatedUser = await prisma.user.update({
        where: {
            id: Number(id),
        },
        data: {
            email,
            name,
        },
    });
    res.json(updatedUser);
}


export async function logout(req, res, next) {
    res.status(200).json({ message: "Logout successful" });
}

export default {
    registerUser,
    getUser,
    getAllUsers,
    deleteUser,
    updateUser,
    loginUser,
    logout,
};