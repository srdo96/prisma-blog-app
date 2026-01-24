import { prisma } from "../../lib/prisma";

const createComment = async (payload: {
    content: string;
    author_id: string;
    blog_id: string;
    user_id: string;
    parent_comment_id?: string;
}) => {
    await prisma.blog.findUniqueOrThrow({
        where: { blog_id: payload.blog_id },
    });

    if (payload.parent_comment_id) {
        await prisma.comment.findUniqueOrThrow({
            where: { comment_id: payload.parent_comment_id },
        });
    }
    return await prisma.comment.create({ data: payload });
};

const getCommentById = async (comment_id: string) => {
    return await prisma.comment.findUniqueOrThrow({
        where: { comment_id },
        include: {
            blog: { select: { blog_id: true, title: true, author_id: true } },
        },
    });
};

const getCommentByAuthorId = async (author_id: string) => {
    console.log(author_id);
    return await prisma.comment.findMany({
        where: { author_id },
        orderBy: { created_at: "desc" },
        include: { blog: { select: { blog_id: true, title: true } } },
    });
};

export const commentService = {
    createComment,
    getCommentById,
    getCommentByAuthorId,
};
