import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, "..", ".env") });

export function getApiKey(): string {
  const key = process.env.APOLLO_API_KEY;
  if (!key)
    throw new Error(
      "APOLLO_API_KEY is required. Copy .env.example to .env and fill in your key."
    );
  return key;
}
