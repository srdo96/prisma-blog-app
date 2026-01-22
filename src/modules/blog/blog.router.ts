import express, { Router } from "express";
import { blogController } from "./blog.controller";

const router: Router = express.Router();

router.post("/", blogController.createBlog);
router.get("/", blogController.getAllBlogs);

export const blogRouter = router;
