import { Blog } from "../../../generated/prisma/client";
import { prisma } from "../../lib/prisma";

const createBlog = async (
    payload: Omit<Blog, "blog_id" | "created_at" | "updated_at" | "author_id">,
    userId: string,
) => {
    const result = await prisma.blog.create({
        data: { ...payload, author_id: userId },
    });
    return result;
};

const getAllBlogs = async () => {
    return await prisma.blog.findMany();
};

export const blogService = { createBlog, getAllBlogs };
