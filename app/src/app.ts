import Fastify, {
  type FastifyInstance,
  type FastifyServerOptions,
} from "fastify";
import corsPlugin from "./plugins/cors";
import sensiblePlugin from "./plugins/sensible";
import viewPlugin from "./plugins/view";
import staticPlugin from "./plugins/static";
import webRoutes from "./routes/web";
import routes from "./routes/index";

export async function buildApp(
  opts: FastifyServerOptions = {},
): Promise<FastifyInstance> {
  const app = Fastify(opts);

  await app.register(corsPlugin);
  await app.register(sensiblePlugin);
  await app.register(viewPlugin);
  await app.register(staticPlugin);
  await app.register(webRoutes);
  await app.register(routes, { prefix: "/api/v1" });

  app.get("/api/v1/ping", async () => ({
    service: "petrol-prices",
    status: "ok",
  }));

  app.get("/health", async () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
  }));

  return app;
}
