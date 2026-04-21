import type { FastifyInstance } from 'fastify';
import path from 'path';
import fs from 'fs';
import { config } from '../config';
import * as venueService from '../services/venue.service';

export default async function photoRoutes(app: FastifyInstance) {
  app.post('/:id/photos', async (req, reply) => {
    const { id } = req.params as { id: string };
    const venueId = parseInt(id);

    const venue = venueService.getVenueById(venueId);
    if (!venue) return reply.notFound('Venue not found');

    const data = await req.file();
    if (!data) return reply.badRequest('No file uploaded');

    const ext = path.extname(data.filename) || '.jpg';
    const filename = `venue_${venueId}_${Date.now()}${ext}`;
    const filepath = path.join(config.uploadDir, filename);

    if (!fs.existsSync(config.uploadDir)) {
      fs.mkdirSync(config.uploadDir, { recursive: true });
    }

    await new Promise<void>((resolve, reject) => {
      const writeStream = fs.createWriteStream(filepath);
      data.file.pipe(writeStream);
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    const isCover = (req.query as Record<string, string>).cover === 'true';
    const photo = venueService.addVenuePhoto(venueId, `/uploads/${filename}`, isCover);
    return reply.code(201).send(photo);
  });

  app.delete('/:id/photos/:photoId', async (req, reply) => {
    const { id, photoId } = req.params as { id: string; photoId: string };
    const deleted = venueService.deleteVenuePhoto(parseInt(id), parseInt(photoId));
    if (!deleted) return reply.notFound('Photo not found');
    return { success: true };
  });
}
