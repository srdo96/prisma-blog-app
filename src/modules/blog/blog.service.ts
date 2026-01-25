import { Blog } from "../../../generated/prisma/client";
import { BlogStatus, CommentStatus } from "../../../generated/prisma/enums";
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
    page,
    limit,
    skip,
    sortBy,
    sortOrder,
}: {
    search: string | undefined;
    tags: string[] | [];
    isFeatured: boolean | undefined;
    status: BlogStatus | undefined;
    author_id: string | undefined;
    page: number;
    limit: number;
    skip: number;
    sortBy: string;
    sortOrder: string;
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
    const result = await prisma.blog.findMany({
        take: limit,
        skip,
        where: {
            AND: [{ OR: andCOndition }],
        },
        orderBy: {
            [sortBy]: sortOrder,
        },
        include: {
            _count: { select: { comments: true } },
        },
    });

    const total = await prisma.blog.count({
        where: {
            AND: [{ OR: andCOndition }],
        },
    });

    return {
        data: result,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

const getBlogByID = async (blogId: string) => {
    // $transaction ensure that both query must work. if one query fails, the other query will be rolled back.
    return await prisma.$transaction(async (tx) => {
        await tx.blog.update({
            where: { blog_id: blogId },
            data: { views: { increment: 1 } },
        });

        return await tx.blog.findUnique({
            where: { blog_id: blogId },
            include: {
                comments: {
                    where: {
                        parent_comment_id: null,
                        status: CommentStatus.APPROVED,
                    },
                    orderBy: { created_at: "desc" },
                    include: {
                        replies: {
                            where: { status: CommentStatus.APPROVED },
                            orderBy: { created_at: "asc" },
                            include: {
                                replies: {
                                    where: { status: CommentStatus.APPROVED },
                                    orderBy: { created_at: "asc" },
                                },
                            },
                        },
                    },
                },
                _count: { select: { comments: true } },
            },
        });
    });
};

const getMyBlogs = async (author_id: string) => {
    await prisma.user.findUniqueOrThrow({
        where: { id: author_id, status: "ACTIVE" },
        select: { id: true },
    });
    const data = await prisma.blog.findMany({
        where: { author_id },
        orderBy: {
            created_at: "desc",
        },
        include: { _count: { select: { comments: true } } },
    });
    const total = await prisma.blog.count({ where: { author_id } });
    // aggregate
    // const totalBlogs = await prisma.blog.aggregate({
    //     _count: { blog_id: true },
    //     where: { author_id },
    // });

    return { total, data };
};

const updateBlog = async (
    blogId: string,
    authorId: string,
    isAdmin: boolean,
    payload: Partial<Blog>,
) => {
    const blogData = await prisma.blog.findUniqueOrThrow({
        where: { blog_id: blogId },
        select: { blog_id: true, author_id: true },
    });

    if (!isAdmin && authorId !== blogData.author_id) {
        throw new Error("Unauthorized user!");
    }
    if (!isAdmin) {
        delete payload.is_featured;
    }

    return await prisma.blog.update({
        where: { blog_id: blogData.blog_id },
        data: payload,
    });
};

const deleteBlog = async (
    blog_id: string,
    author_id: string,
    isAdmin: boolean,
) => {
    // Ensure the blog exists
    const blog = await prisma.blog.findUnique({
        where: { blog_id },
        select: { author_id: true },
    });
    if (!blog) {
        throw new Error("Blog not found");
    }

    // Only allow deletion if admin or author of blog
    if (!isAdmin && blog.author_id !== author_id) {
        throw new Error("Unauthorized user!");
    }

    return await prisma.blog.delete({
        where: { blog_id },
    });
};

const getStats = async () => {
    return await prisma.$transaction(async (tx) => {
        const [
            totalBlog,
            totalPublishedBlog,
            totalDraftBlog,
            totalArchivedBlog,
            totalComment,
            totalApprovedComment,
            totalRejectedComment,
            totalUser,
            adminCount,
            userCount,
            totalViews,
        ] = await Promise.all([
            tx.blog.count(),
            tx.blog.count({
                where: { status: "PUBLISHED" },
            }),
            tx.blog.count({
                where: { status: "DRAFT" },
            }),
            tx.blog.count({
                where: { status: "ARCHIVED" },
            }),
            tx.comment.count(),
            tx.comment.count({
                where: { status: "APPROVED" },
            }),
            tx.comment.count({
                where: { status: "REJECT" },
            }),
            tx.user.count(),
            tx.user.count({
                where: { role: "ADMIN" },
            }),
            tx.user.count({
                where: { role: "USER" },
            }),
            tx.blog.aggregate({
                _sum: { views: true },
            }),
        ]);
        return {
            totalBlog,
            totalPublishedBlog,
            totalDraftBlog,
            totalArchivedBlog,
            totalComment,
            totalApprovedComment,
            totalRejectedComment,
            totalUser,
            adminCount,
            userCount,
            totalViews: totalViews._sum.views,
        };
    });
};

export const blogService = {
    createBlog,
    getAllBlogs,
    getBlogByID,
    getMyBlogs,
    updateBlog,
    deleteBlog,
    getStats,
};
