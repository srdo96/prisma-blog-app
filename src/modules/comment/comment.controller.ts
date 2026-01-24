import { Request, Response } from "express";
import { commentService } from "./comment.service";

const createComment = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(400).json({ error: "Unauthorized!" });
        }
        req.body.author_id = user.id;
        const result = await commentService.createComment(req.body);
        res.status(201).json(result);
    } catch (err) {
        res.status(400).json({
            error: "Comment creation failed",
            details: err,
        });
    }
};

export const commentController = { createComment };
