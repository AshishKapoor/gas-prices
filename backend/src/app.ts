import Fastify, {
  type FastifyInstance,
  type FastifyServerOptions,
} from "fastify";
import multipart from "@fastify/multipart";
import corsPlugin from "./plugins/cors";
import sensiblePlugin from "./plugins/sensible";
import staticPlugin from "./plugins/static";
import routes from "./routes/index";

export async function buildApp(
  opts: FastifyServerOptions = {},
): Promise<FastifyInstance> {
  const app = Fastify(opts);

  await app.register(corsPlugin);
  await app.register(sensiblePlugin);
  await app.register(staticPlugin);
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });
  await app.register(routes, { prefix: "/api/v1" });

  app.get("/", async () => ({
    service: "weekend-rides-backend",
    status: "ok",
    api: "/api/v1",
    health: "/health",
  }));

  app.get("/health", async () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
  }));

  return app;
}
