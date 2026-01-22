import { Blog } from "../../../generated/prisma/client";
import { prisma } from "../../lib/prisma";

const createBlog = async (
    payload: Omit<Blog, "blog_id" | "created_at" | "updated_at">,
) => {
    const result = await prisma.blog.create({
        data: payload,
    });
    return result;
};

const getAllBlogs = async () => {
    return await prisma.blog.findMany();
};

export const blogService = { createBlog, getAllBlogs };
