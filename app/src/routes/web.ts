import type { FastifyInstance } from "fastify";

export default async function webRoutes(app: FastifyInstance) {
  app.get('/favicon.ico', async (_, reply) => {
    return reply.redirect('/public/favicon/favicon.ico');
  });

  app.get("/", async (request, reply) => {
    return reply.view("index.ejs", {
      title: "Mehngayi Dayan",
    });
  });
}
