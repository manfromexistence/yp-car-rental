// Stubbed Polar client (original SDK API mismatch)
export const polar = {
  accessToken: process.env.POLAR_ACCESS_TOKEN,
  server: process.env.NODE_ENV === "production" ? "production" : "sandbox",
} as any;
