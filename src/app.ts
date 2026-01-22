import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express, { Application } from "express";
import { auth } from "./lib/auth";
import { blogRouter } from "./modules/blog/blog.router";

const app: Application = express();

app.use(
    cors({
        origin: process.env.BASE_URL || "http://localhost:4000",
        credentials: true,
    }),
);
app.use(express.json());
app.all("/api/auth/{*splat}", toNodeHandler(auth));

app.use("/blogs", blogRouter);

app.get("/", (_req, res) => {
    res.send("This is a Blog Application");
});

export default app;
