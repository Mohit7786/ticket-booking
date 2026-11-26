import { config } from 'dotenv';

/**
 * Load environment variables for tests.
 * .env.test takes priority; .env fills in any remaining vars.
 * dotenv does NOT override already-set process.env variables by default.
 */
config({ path: '.env.test' });
config();
