import fp from "fastify-plugin";
import staticPlugin from "@fastify/static";
import type { FastifyInstance } from "fastify";
import fs from "fs";
import { config } from "../config";

export default fp(async function (app: FastifyInstance) {
  if (!fs.existsSync(config.uploadDir)) {
    fs.mkdirSync(config.uploadDir, { recursive: true });
  }

  await app.register(staticPlugin, {
    root: config.uploadDir,
    prefix: "/uploads/",
  });
});
