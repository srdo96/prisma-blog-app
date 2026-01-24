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

const getCommentByID = async (req: Request, res: Response) => {
    try {
        const { commentId } = req.params;
        if (!commentId) throw new Error("Comment Id Required!");
        const result = await commentService.getCommentById(commentId as string);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Error Occur",
            details: error,
        });
    }
};
const getCommentByAuthorID = async (req: Request, res: Response) => {
    try {
        const { authorId } = req.params;
        if (!authorId) throw new Error("Author Id Required!");
        const result = await commentService.getCommentByAuthorId(
            authorId as string,
        );
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Error Occur",
            details: error,
        });
    }
};

const updateCommentByID = async (req: Request, res: Response) => {
    try {
        const { commentId } = req.params;
        if (!commentId) throw new Error("Comment Id Required!");
        const userId = req.user?.id;
        if (!userId) throw new Error("Unauthorize User! Please login!");

        const result = await commentService.updateCommentById(
            req.body,
            commentId as string,
            userId,
        );

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Error Occur",
            details: error,
        });
    }
};

const moderateCommentByID = async (req: Request, res: Response) => {
    try {
        const { commentId } = req.params;

        if (!commentId) throw new Error("Comment Id Required!");

        const result = await commentService.moderateCommentById(
            req.body,
            commentId as string,
        );

        res.status(200).json(result);
    } catch (error) {
        const errorMessage =
            error instanceof Error ? error.message : "Comment update failed!";
        res.status(500).json({
            error: errorMessage,
            details: error,
        });
    }
};

const deleteCommentById = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        if (!user) throw new Error("Unauthorize User. Plz Login");
        const { commentId } = req.params;
        if (!commentId) throw new Error("Comment Id Required!");
        const result = await commentService.deleteCommentById(
            commentId as string,
            user.id,
        );
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Error Occur",
            details: error,
        });
    }
};

export const commentController = {
    createComment,
    getCommentByID,
    getCommentByAuthorID,
    updateCommentByID,
    moderateCommentByID,
    deleteCommentById,
};
