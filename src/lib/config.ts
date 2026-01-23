import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../../.env"),
});

const env = process.env;
export const config = {
    app: {
        port: process.env.PORT ? Number(process.env.PORT) : 5000,
        url: process.env.BASE_URL || "http://localhost:5000",
    },
    db: {
        url: process.env.DATABASE_URL!,
    },
    auth: {
        google: {
            appUser: env.APP_USER,
            appPassword: env.APP_PASSWORD,
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
        },
        betterAuth: {
            secret: env.BETTER_AUTH_SECRET,
            url: env.BETTER_AUTH_URL,
        },
    },
    admin: {
        name: String(env.ADMIN_NAME),
        email: String(env.ADMIN_EMAIL),
        password: env.ADMIN_PASSWORD as string,
    },
};
