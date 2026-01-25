import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express, { Application } from "express";
import { auth } from "./lib/auth";
import { config } from "./lib/config";
import errorHandler from "./middlewares/globalErrorHandler";
import notFound from "./middlewares/notFound";
import { blogRouter } from "./modules/blog/blog.router";
import { commentRouter } from "./modules/comment/comment.router";

const app: Application = express();

app.use(
    cors({
        origin: config.app.url || "http://localhost:4000",
        credentials: true,
    }),
);
app.use(express.json());
app.all("/api/auth/{*splat}", toNodeHandler(auth));

app.use("/blogs", blogRouter);
app.use("/comments", commentRouter);
app.get("/", (_req, res) => {
    res.send("This is a Blog Application");
});

app.use(notFound);
app.use(errorHandler);

export default app;
