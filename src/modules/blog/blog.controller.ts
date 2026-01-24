import { Request, Response } from "express";
import { BlogStatus } from "../../../generated/prisma/enums";
import { UserRole } from "../../middlewares/auth";
import paginationSortingHelper from "../../utils/paginationSortingHelper";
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

const getAllBlogs = async (req: Request, res: Response) => {
    try {
        const { search } = req.query;
        const searchString = typeof search === "string" ? search : undefined;

        const tags = req.query.tags
            ? (req.query.tags as string).split(",")
            : [];

        const isFeatured = req.query.is_featured
            ? req.query.is_featured === "true"
                ? true
                : req.query.is_featured === "false"
                  ? false
                  : undefined
            : undefined;
        // console.log(isFeatured);

        const status = req.query.status as BlogStatus | undefined;

        const author_id = req.query.author_id as string | undefined;

        const { page, limit, skip, sortBy, sortOrder } =
            paginationSortingHelper(req.query);

        const result = await blogService.getAllBlogs({
            search: searchString,
            tags,
            isFeatured,
            status,
            author_id,
            page,
            limit,
            skip,
            sortBy,
            sortOrder,
        });

        res.status(200).json({ result });
    } catch (err) {
        res.status(500).json({
            error: "Error Occur",
            details: err,
        });
    }
};

const getBlogByID = async (req: Request, res: Response) => {
    try {
        const { blogId } = req.params;
        if (!blogId) throw new Error("Blog Id Required!");
        const result = await blogService.getBlogByID(blogId as string);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Error Occur",
            details: error,
        });
    }
};

const getMyBlogs = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) throw new Error("Unauthorized! Pleas Log in!");
        const result = await blogService.getMyBlogs(userId);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Blog fetch failed",
            details: error,
        });
    }
};

const updateBlog = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) throw new Error("Unauthorized! Pleas Log in!");
        const isAdmin = req.user?.role === UserRole.ADMIN;
        const { postId } = req.params;
        const result = await blogService.updateBlog(
            postId as string,
            userId,
            isAdmin,
            req.body,
        );
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Blog update failed",
            details: error,
        });
    }
};
const deleteBlog = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) throw new Error("Unauthorized! Pleas Log in!");
        const isAdmin = req.user?.role === UserRole.ADMIN;
        const { blogId } = req.params;
        const result = await blogService.deleteBlog(
            blogId as string,
            userId,
            isAdmin,
        );
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Blog delete failed",
            details: error,
        });
    }
};
const getStats = async (req: Request, res: Response) => {
    try {
        const result = await blogService.getStats();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            error: "Stats fetch failed",
            details: error,
        });
    }
};
export const blogController = {
    createBlog,
    getAllBlogs,
    getBlogByID,
    getMyBlogs,
    updateBlog,
    deleteBlog,
    getStats,
};
