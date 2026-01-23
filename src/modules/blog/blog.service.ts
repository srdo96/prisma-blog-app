import { Blog, BlogStatus } from "../../../generated/prisma/client";
import { BlogWhereInput } from "../../../generated/prisma/models";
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

const getAllBlogs = async ({
    search,
    tags,
    isFeatured,
    status,
    author_id,
}: {
    search: string | undefined;
    tags: string[] | [];
    isFeatured: boolean | undefined;
    status: BlogStatus | undefined;
    author_id: string | undefined;
}) => {
    const andCOndition: BlogWhereInput[] = [];
    if (search) {
        andCOndition.push({
            OR: [
                {
                    title: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
                {
                    content: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
                { tags: { has: search } },
            ],
        });
    }
    if (tags.length > 0) {
        andCOndition.push({
            tags: { hasEvery: tags },
        });
    }
    if (typeof isFeatured === "boolean") {
        andCOndition.push({ is_featured: isFeatured });
    }

    if (status) {
        andCOndition.push({ status });
    }

    if (author_id) {
        andCOndition.push({ author_id });
    }

    return await prisma.blog.findMany({
        where: {
            AND: [{ OR: andCOndition }],
        },
    });
};

export const blogService = { createBlog, getAllBlogs };
