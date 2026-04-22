import type { FastifyInstance } from "fastify";

export default async function webRoutes(app: FastifyInstance) {
  app.get("/", async (request, reply) => {
    return reply.view("index.ejs", {
      title: "Petrol & Diesel Prices India",
    });
  });
}
