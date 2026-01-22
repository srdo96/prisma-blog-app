import { fromNodeHeaders } from "better-auth/node";
import express, { NextFunction, Request, Response, Router } from "express";
import { blogController } from "./blog.controller";
import auth, { UserRole } from "../../middlewares/auth";

const router: Router = express.Router();

router.post("/", auth(UserRole.USER), blogController.createBlog);
router.get("/", auth(UserRole.USER), blogController.getAllBlogs);

export const blogRouter = router;
