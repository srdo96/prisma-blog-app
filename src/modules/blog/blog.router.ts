import express, { Router } from "express";
import auth, { UserRole } from "../../middlewares/auth";
import { blogController } from "./blog.controller";

const router: Router = express.Router();

router.post(
    "/",
    auth(UserRole.USER, UserRole.ADMIN),
    blogController.createBlog,
);
router.get("/", blogController.getAllBlogs);
router.get("/stats", auth(UserRole.ADMIN), blogController.getStats);
router.get(
    "/my-blogs",
    auth(UserRole.USER, UserRole.ADMIN),
    blogController.getMyBlogs,
);
router.patch(
    "/:blogId",
    auth(UserRole.USER, UserRole.ADMIN),
    blogController.updateBlog,
);
router.delete(
    "/:blogId",
    auth(UserRole.USER, UserRole.ADMIN),
    blogController.deleteBlog,
);

router.get("/:blogId", blogController.getBlogByID);

export const blogRouter = router;
