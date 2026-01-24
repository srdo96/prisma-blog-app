import { CommentStatus } from "../../../generated/prisma/enums";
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
    return await prisma.comment.findMany({
        where: { author_id },
        orderBy: { created_at: "desc" },
        include: { blog: { select: { blog_id: true, title: true } } },
    });
};

const updateCommentById = async (
    payload: {
        content: string;
        status: CommentStatus;
    },
    commentId: string,
    userId: string,
) => {
    return prisma.comment.update({
        where: { comment_id: commentId, author_id: userId },
        data: payload,
    });
};

const moderateCommentById = async (
    { status }: { status: CommentStatus },
    commentId: string,
) => {
    const comment = await prisma.comment.findUniqueOrThrow({
        where: { comment_id: commentId },
        select: { comment_id: true, status: true },
    });

    if (comment.status === status) {
        throw new Error("Status Already Updated");
    }

    return prisma.comment.update({
        where: { comment_id: commentId },
        data: { status },
    });
};

const deleteCommentById = async (comment_id: string, userId: string) => {
    return await prisma.comment.delete({
        where: {
            comment_id,
            author_id: userId,
        },
    });
};

export const commentService = {
    createComment,
    getCommentById,
    getCommentByAuthorId,
    updateCommentById,
    moderateCommentById,
    deleteCommentById,
};
