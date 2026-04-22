import fp from "fastify-plugin";
import fastifyStatic from "@fastify/static";
import path from "path";
import type { FastifyInstance } from "fastify";

export default fp(async function (app: FastifyInstance) {
  await app.register(fastifyStatic, {
    root: path.join(__dirname, "../..", "public"),
    prefix: "/public/",
  });
});
