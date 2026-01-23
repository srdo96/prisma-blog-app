import app from "./app";
import { config } from "./lib/config";
import { prisma } from "./lib/prisma";

const PORT = config.app.port || 5000;

async function main() {
    try {
        await prisma.$connect();
        console.log("Connected to the database successfully.");

        app.listen(PORT, () => {
            console.log(`Server is running on ${PORT}`);
        });
    } catch (error) {
        console.error("An error Occurred", error);
        await prisma.$disconnect();
        process.exit(1);
    }
}

main();
