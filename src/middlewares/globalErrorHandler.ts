import { NextFunction, Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client";

function errorHandler(
    err: any,
    req: Request,
    res: Response,
    next: NextFunction,
) {
    let statusCode = 500;
    let errorMessage = "Internal Server Error";
    // let errorDetails = err;

    if (err instanceof Prisma.PrismaClientValidationError) {
        statusCode = 400;
        errorMessage = "You provide incorrect field type or missing fields";
    } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2025") {
            statusCode = 400;
            errorMessage = "Requested record not found";
        } else if (err.code === "P2003") {
            statusCode = 400;
            errorMessage = "Foreign Key constraint failed";
        }
    } else if (err instanceof Prisma.PrismaClientUnknownRequestError) {
        statusCode = 500;
        errorMessage = "An unknown database error occurred.";
    }

    res.status(statusCode);
    res.json({ message: errorMessage, error: err });
}

export default errorHandler;
