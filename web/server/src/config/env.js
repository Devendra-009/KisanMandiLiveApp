import dotenv from "dotenv";

dotenv.config();

const required = ["MONGODB_URI", "JWT_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    console.warn(`⚠️ Missing environment variable: ${key}`);
  }
}

if (process.env.NODE_ENV === "production") {
  const insecureSecret = !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || /replace-with|changeme|secret$/i.test(process.env.JWT_SECRET);
  if (insecureSecret) {
    throw new Error("JWT_SECRET must be a unique 32+ character secret in production.");
  }
  if (!process.env.MONGODB_URI || /USERNAME|PASSWORD/.test(process.env.MONGODB_URI)) {
    throw new Error("MONGODB_URI must be configured with production credentials.");
  }
}

export default process.env;
