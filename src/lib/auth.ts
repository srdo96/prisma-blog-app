import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import nodemailer from "nodemailer";
import { config } from "./config";
import { prisma } from "./prisma";

const htmlData = (VERIFICATION_URL: string) => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Verify Your Email</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f5f7fb;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table width="100%" max-width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
            
            <!-- Header -->
            <tr>
              <td style="padding:24px 32px;background:#0f172a;color:#ffffff;">
                <h1 style="margin:0;font-size:22px;">Prisma Blog</h1>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding:32px;color:#1f2937;">
                <h2 style="margin-top:0;">Verify your email address</h2>
                <p style="font-size:14px;line-height:1.6;">
                  Thanks for signing up! Please confirm your email address by clicking the button below.
                </p>

                <p style="text-align:center;margin:32px 0;">
                  <a
                    href="${VERIFICATION_URL}"
                    style="
                      background:#2563eb;
                      color:#ffffff;
                      padding:12px 24px;
                      text-decoration:none;
                      border-radius:6px;
                      display:inline-block;
                      font-weight:bold;
                    "
                  >
                    Verify Email
                  </a>
                </p>

                <p style="font-size:12px;color:#6b7280;line-height:1.5;">
                  If the button doesn’t work, copy and paste this link into your browser:
                </p>

                <p style="font-size:12px;word-break:break-all;">
                  <a href="${VERIFICATION_URL}" style="color:#2563eb;">
                     ${VERIFICATION_URL}
                  </a>
                </p>

                <p style="font-size:12px;color:#6b7280;">
                  This link will expire in 24 hours. If you didn’t create an account, you can safely ignore this email.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:16px;text-align:center;font-size:12px;color:#9ca3af;background:#f9fafb;">
                © 2026 Prisma Blog. All rights reserved.
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // Use true for port 465, false for port 587
    auth: {
        user: config.auth.google.appUser,
        pass: config.auth.google.appPassword,
    },
});

export const auth = betterAuth({
    baseURL: config.auth.betterAuth.url,
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        requireEmailVerification: true,
    },
    emailVerification: {
        sendOnSignUp: true,
        sendVerificationEmail: async ({ user, url, token }, request) => {
            try {
                const verificationUrl = `process.env.APP_URL/verify-email?token=${token}`;
                const info = await transporter.sendMail({
                    from: '"Prisma Blog" <pirsmablog@ethereal.email>',
                    to: user.email,
                    subject: "Verify Your Email",
                    html: htmlData(verificationUrl), // HTML version of the message
                });
                console.log("Message sent:", info.messageId);
            } catch (err) {
                console.error(err);
                throw err;
            }
        },
        autoSignInAfterVerification: true,
    },
    socialProviders: {
        google: {
            prompt: "select_account consent",
            accessType: "offline",
            clientId: config.auth.google.clientId as string,
            clientSecret: config.auth.google.clientSecret as string,
        },
    },

    user: {
        additionalFields: {
            role: { type: "string", defaultValue: "USER", required: false },
            phone: { type: "string", required: false },
            status: { type: "string", defaultValue: "ACTIVE", required: false },
        },
    },
    trustedOrigins: [config.app.url!],

    database: prismaAdapter(prisma, {
        provider: "postgresql", // or "mysql", "postgresql", ...etc
    }),
});
