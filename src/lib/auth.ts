import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getDatabase } from "./mongodb";

type BetterAuthInstance = ReturnType<typeof createAuthInstance>;

function createAuthInstance() {
  const db = getDatabase();
  const normalizeUrl = (url?: string) => (url ? url.trim().replace(/\/$/, "") : "");

  const baseURL =
    normalizeUrl(process.env.BETTER_AUTH_URL) ||
    normalizeUrl(process.env.NEXT_PUBLIC_APP_URL) ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";

  const trustedOrigins = Array.from(
    new Set(
      [
        baseURL,
        normalizeUrl(process.env.NEXT_PUBLIC_APP_URL),
        normalizeUrl(process.env.BETTER_AUTH_URL),
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
        "https://keya-salon-frontend.vercel.app",
        "http://localhost:3000",
      ].filter(Boolean)
    )
  );

  const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const secret = process.env.BETTER_AUTH_SECRET?.trim();

  return betterAuth({
    baseURL,
    secret,
    trustedOrigins,
    database: mongodbAdapter(db),
    user: {
      modelName: "users",
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "customer",
          input: false,
        },
        isBlocked: {
          type: "boolean",
          defaultValue: false,
          input: false,
        },
        phone: {
          type: "string",
          required: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    ...(googleClientId && googleClientSecret
      ? {
          socialProviders: {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
            },
          },
        }
      : {}),
  });
}

let cachedAuth: BetterAuthInstance | null = null;

export function getAuth(): BetterAuthInstance {
  if (!cachedAuth) {
    cachedAuth = createAuthInstance();
  }
  return cachedAuth;
}
