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

export const commentService = { createComment };
