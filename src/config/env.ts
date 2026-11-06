import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3000),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_OPENLABS_SITE_URL: z.string().url().default("https://openlabs.org.in"),
  NEXT_PUBLIC_OPENLABS_API_URL: z.string().url().optional().or(z.literal("")).default(""),
  NEXT_PUBLIC_CHEMISTRY_ENGINE_URL: z.string().url().optional().or(z.literal("")).default(""),
  JWT_SECRET: z.string().min(16).default("openlabs-dev-secret-do-not-use-in-production-min-32-chars"),
  COOKIE_DOMAIN: z.string().default("localhost"),
});

export type Env = z.infer<typeof envSchema>;

function getEnv(): Env {
  const result = envSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_OPENLABS_SITE_URL: process.env.NEXT_PUBLIC_OPENLABS_SITE_URL,
    NEXT_PUBLIC_OPENLABS_API_URL: process.env.NEXT_PUBLIC_OPENLABS_API_URL,
    NEXT_PUBLIC_CHEMISTRY_ENGINE_URL: process.env.NEXT_PUBLIC_CHEMISTRY_ENGINE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    COOKIE_DOMAIN: process.env.COOKIE_DOMAIN,
  });

  if (!result.success) {
    console.error("Invalid environment variables:", result.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables");
  }

  return result.data;
}

export const env = getEnv();
export { envSchema };

