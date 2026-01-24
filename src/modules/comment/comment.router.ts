import express, { Router } from "express";
import auth, { UserRole } from "../../middlewares/auth";
import { commentController } from "./comment.controller";

const router: Router = express.Router();

router.post(
    "/",
    auth(UserRole.USER, UserRole.ADMIN),
    commentController.createComment,
);

router.get("/author/:authorId", commentController.getCommentByAuthorID);
router.get("/:commentId", commentController.getCommentByID);
router.patch(
    "/:commentId",
    auth(UserRole.USER, UserRole.ADMIN),
    commentController.updateCommentByID,
);
router.patch(
    "/moderate/:commentId",
    auth(UserRole.ADMIN),
    commentController.moderateCommentByID,
);
router.delete(
    "/:commentId",
    auth(UserRole.USER, UserRole.ADMIN),
    commentController.deleteCommentById,
);

export const commentRouter = router;
