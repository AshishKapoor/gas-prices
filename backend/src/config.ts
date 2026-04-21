import 'dotenv/config';
import path from 'path';

export const config = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  host: process.env.HOST ?? '0.0.0.0',
  dbPath: process.env.DB_PATH ?? path.join(process.cwd(), 'data', 'app.db'),
  uploadDir: process.env.UPLOAD_DIR ?? path.join(process.cwd(), 'uploads'),
};
