import { config } from "../lib/config";
import { prisma } from "../lib/prisma";
import { UserRole } from "../middlewares/auth";

async function seedAdmin() {
    try {
        // Check user exist on db or not
        const existingUser = await prisma.user.findUnique({
            where: { email: config.admin.email },
        });
        if (existingUser) {
            throw new Error("User Already Exist !!");
        }

        // Better-auth sign-up only accepts: name, email, password
        const signUpData = {
            name: config.admin.name,
            email: config.admin.email,
            password: config.admin.password,
        };

        const signUpAdmin = await fetch(
            `${config.app.url}/api/auth/sign-up/email`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: config.app.url,
                },
                body: JSON.stringify(signUpData),
            },
        );

        if (!signUpAdmin.ok) {
            const errorText = await signUpAdmin.text();
            throw new Error(
                `Failed to create admin user: ${signUpAdmin.status} ${signUpAdmin.statusText} - ${errorText}`,
            );
        }

        const result = await signUpAdmin.json();
        console.log("User created, updating role and email verification...");

        // Update user with admin role and verified email
        const updatedUser = await prisma.user.update({
            where: { email: config.admin.email },
            data: {
                role: UserRole.ADMIN,
                emailVerified: true,
            },
        });

        console.log("✅ Admin user created successfully:", {
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            emailVerified: updatedUser.emailVerified,
        });
    } catch (error: any) {
        if (error.code === "ECONNREFUSED") {
            console.error(
                `\n❌ Connection refused! Make sure the server is running on http://localhost:5000\n`,
            );
            console.error("💡 Start the server first with: pnpm dev\n");
        } else {
            console.error("Error seeding admin:", error.message || error);
        }
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

seedAdmin();

// import { config } from "../lib/config";
// import { prisma } from "../lib/prisma";
// import { UserRole } from "../middlewares/auth";

// async function seedAdmin() {
//     try {
//         const adminData = {
//             name: config.admin.name,
//             email: config.admin.email,
//             role: UserRole.ADMIN,
//             password: config.admin.password,
//             emailVerified: true,
//         };
//         // console.log({ adminData });
//         // Check user exist on db or not
//         const existingUser = await prisma.user.findUnique({
//             where: { email: adminData.email },
//         });
//         if (existingUser) {
//             throw new Error("User Already Exist !!");
//         }

//         const signUpAdmin = await fetch(
//             `${config.app.url}/api/auth/sign-up/email`,
//             {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                     Origin: config.app.url,
//                 },
//                 body: JSON.stringify(adminData),
//             },
//         );
//         console.log(signUpAdmin);
//     } catch (error) {
//         console.error(error);
//     }
// }

// seedAdmin();
