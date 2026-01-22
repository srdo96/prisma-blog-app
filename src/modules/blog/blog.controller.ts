import { Request, Response } from "express";
import { blogService } from "./blog.service";

const createBlog = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(400).json({ error: "Unauthorized!" });
        }
        const result = await blogService.createBlog(req.body, user.id);
        res.status(201).json(result);
    } catch (err) {
        res.status(400).json({
            error: "Blog creation failed",
            details: err,
        });
    }
};

const getAllBlogs = async (_req: Request, res: Response) => {
    console.log(_req.user);
    try {
        const result = await blogService.getAllBlogs();
        res.status(200).json({ result });
    } catch (err) {
        res.status(500).json({
            error: "Error Occur",
            details: err,
        });
    }
};

export const blogController = { createBlog, getAllBlogs };
