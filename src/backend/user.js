import express from "express";
import jwt from "jsonwebtoken";
import z from "zod";
import { JWT_SECRET, ADMIN_EMAILS } from "./config.js";
import mongoose from "mongoose";
import cors from "cors";

await mongoose.connect(
    "mongodb+srv://campusconnect_user:diptanshu21@campusconnect.5z8ipho.mongodb.net/?appName=CampusConnect"
);

const UserSchema = new mongoose.Schema({
    username: String,
    password: String,
    firstname: String,
    mobile: String,
    isAdmin: { type: Boolean, default: false },
});
const User = mongoose.model("User", UserSchema);

const AnnouncementSchema = new mongoose.Schema({
    title: { type: String, required: true },
    message: { type: String, required: true },
    authorName: String,
    createdAt: { type: Date, default: Date.now },
});
const Announcement = mongoose.model("Announcement", AnnouncementSchema);

function isAdminEmail(email) {
    return ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(email.toLowerCase());
}

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Please sign in to continue" });
    }
    try {
        const token = authHeader.slice(7);
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch {
        return res.status(401).json({ message: "Session expired. Please sign in again." });
    }
}

async function adminMiddleware(req, res, next) {
    try {
        const user = await User.findById(req.userId);
        if (!user?.isAdmin) {
            return res.status(403).json({ message: "Admin access required" });
        }
        req.user = user;
        next();
    } catch {
        return res.status(500).json({ message: "Could not verify admin access" });
    }
}

function userPayload(user) {
    return {
        firstname: user.firstname,
        username: user.username,
        isAdmin: user.isAdmin === true,
    };
}

const signupSchema = z.object({
    username: z.string().email(),
    password: z.string().min(6).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/),
    firstname: z.string().min(3),
    mobile: z.string().regex(/^\d{10}$/),
});

const signinSchema = z.object({
    username: z.string().email(),
    password: z.string().min(6).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/),
});

const announcementSchema = z.object({
    title: z.string().min(3).max(120),
    message: z.string().min(5).max(1000),
});

const app = express();
app.use(cors());
app.use(express.json());

const router = express.Router();
app.use("/api", router);

router.post("/signup", async (req, res) => {
    const body = req.body;
    const validate = signupSchema.safeParse(body);
    if (!validate.success) {
        return res.status(400).json({
            message:
                "Invalid inputs! Password should be min 6 character long along with at least one lowercase, uppercase and number.",
        });
    }
    const existingUser = await User.findOne({ username: body.username });
    if (existingUser) {
        return res.status(409).json({ message: "Email already taken" });
    }
    const dbUser = await User.create({
        ...body,
        isAdmin: isAdminEmail(body.username),
    });
    const token = jwt.sign({ userId: dbUser._id }, JWT_SECRET);
    res.status(201).json({
        message: "User created successfully",
        token,
        user: userPayload(dbUser),
    });
});

router.post("/signin", async (req, res) => {
    const body = req.body;
    const validate = signinSchema.safeParse(body);
    if (!validate.success) {
        return res.status(400).json({ message: "Newcomer what's the hurry!Signup first" });
    }
    const existingUser = await User.findOne({ username: body.username });
    if (!existingUser) {
        return res.status(404).json({ message: "You need to signup first" });
    }
    if (existingUser.password !== body.password) {
        return res.status(401).json({ message: "Incorrect password" });
    }

    if (isAdminEmail(body.username) && !existingUser.isAdmin) {
        existingUser.isAdmin = true;
        await existingUser.save();
    }

    const token = jwt.sign({ userId: existingUser._id }, JWT_SECRET);
    res.status(200).json({
        token,
        user: userPayload(existingUser),
    });
});

router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if (isAdminEmail(user.username) && !user.isAdmin) {
            user.isAdmin = true;
            await user.save();
        }
        res.status(200).json({ user: userPayload(user) });
    } catch {
        res.status(500).json({ message: "Could not load user profile" });
    }
});

router.get("/announcements", authMiddleware, async (_req, res) => {
    try {
        const announcements = await Announcement.find().sort({ createdAt: -1 });
        res.status(200).json({ announcements });
    } catch {
        res.status(500).json({ message: "Could not load announcements" });
    }
});

router.post("/announcements", authMiddleware, adminMiddleware, async (req, res) => {
    const validate = announcementSchema.safeParse(req.body);
    if (!validate.success) {
        return res.status(400).json({ message: "Title (min 3 chars) and message (min 5 chars) are required." });
    }

    const announcement = await Announcement.create({
        title: req.body.title.trim(),
        message: req.body.message.trim(),
        authorName: req.user.firstname || "Admin",
    });

    res.status(201).json({ announcement });
});

router.delete("/announcements/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
        return res.status(404).json({ message: "Announcement not found" });
    }
    res.status(200).json({ message: "Announcement deleted" });
});

app.listen(3001, () => {
    console.log("Server running on http://localhost:3001");
});

export { router };
