import { describe, it, expect } from "vitest";
import { envSchema } from "@/config/env";

describe("Environment Variable Validation", () => {
  it("should validate default environment variables safely", () => {
    const validConfig = {
      NODE_ENV: "development",
      PORT: "3000",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_OPENLABS_SITE_URL: "https://openlabs.org.in",
      NEXT_PUBLIC_OPENLABS_API_URL: "https://api.openlabs.org.in",
      NEXT_PUBLIC_CHEMISTRY_ENGINE_URL: "http://localhost:8000",
      JWT_SECRET: "minimum-16-characters-secret-string",
      COOKIE_DOMAIN: "localhost",
    };

    const parsed = envSchema.safeParse(validConfig);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.PORT).toBe(3000);
      expect(parsed.data.NODE_ENV).toBe("development");
    }
  });

  it("should reject invalid URL values", () => {
    const invalidConfig = {
      NEXT_PUBLIC_APP_URL: "not-a-valid-url",
      JWT_SECRET: "minimum-16-characters-secret-string",
    };

    const parsed = envSchema.safeParse(invalidConfig);
    expect(parsed.success).toBe(false);
  });

  it("should enforce minimum length for JWT_SECRET", () => {
    const invalidConfig = {
      JWT_SECRET: "short",
    };

    const parsed = envSchema.safeParse(invalidConfig);
    expect(parsed.success).toBe(false);
  });

  it("should allow optional or empty external API and chemistry engine URLs", () => {
    const standaloneConfig = {
      NEXT_PUBLIC_OPENLABS_API_URL: "",
      NEXT_PUBLIC_CHEMISTRY_ENGINE_URL: "",
      JWT_SECRET: "minimum-16-characters-secret-string",
    };

    const parsed = envSchema.safeParse(standaloneConfig);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.NEXT_PUBLIC_OPENLABS_API_URL).toBe("");
      expect(parsed.data.NEXT_PUBLIC_CHEMISTRY_ENGINE_URL).toBe("");
    }
  });
});

