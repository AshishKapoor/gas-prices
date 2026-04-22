import fp from "fastify-plugin";
import staticPlugin from "@fastify/static";
import path from "path";
import type { FastifyInstance } from "fastify";

export default fp(async function (app: FastifyInstance) {
  await app.register(staticPlugin, {
    root: path.join(__dirname, "../..", "public"),
    prefix: "/public/",
    decorateReply: false, // Since upload static plugin already decorates reply with reply.sendFile
  });
});
