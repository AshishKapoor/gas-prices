import fp from "fastify-plugin";
import pointOfView from "@fastify/view";
import ejs from "ejs";
import path from "path";
import type { FastifyInstance } from "fastify";

export default fp(async function (app: FastifyInstance) {
  await app.register(pointOfView, {
    engine: {
      ejs: ejs,
    },
    root: path.join(__dirname, "../..", "views"),
  });
});
