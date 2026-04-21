import fp from 'fastify-plugin';
import staticPlugin from '@fastify/static';
import type { FastifyInstance } from 'fastify';
import { config } from '../config';

export default fp(async function (app: FastifyInstance) {
  await app.register(staticPlugin, {
    root: config.uploadDir,
    prefix: '/uploads/',
  });
});
