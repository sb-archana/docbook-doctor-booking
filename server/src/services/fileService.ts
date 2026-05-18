import { eq } from 'drizzle-orm';
import { db } from '../db';
import { files, fileChunks } from '../db/schema';

const CHUNK_SIZE = 65536; // 64 KB

export async function saveFile(
  buffer: Buffer,
  meta: { originalname: string; mimetype: string; size: number },
): Promise<number> {
  const ext = meta.originalname.split('.').pop()?.toLowerCase() ?? '';
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const chunks = splitChunks(buffer);

  const [file] = await db
    .insert(files)
    .values({
      name: meta.originalname,
      altName: meta.originalname,
      filename,
      mimeType: meta.mimetype,
      ext,
      size: meta.size,
      chunkCount: chunks.length,
      storagePath: '',
    })
    .returning({ id: files.id });

  for (let i = 0; i < chunks.length; i++) {
    await db.insert(fileChunks).values({ fileId: file.id, chunkIndex: i, data: chunks[i] });
  }

  return file.id;
}

export async function getFile(
  id: number,
): Promise<{ buffer: Buffer; mimeType: string; filename: string } | null> {
  const [file] = await db.select().from(files).where(eq(files.id, id));
  if (!file || file.isDeleted) return null;

  const chunks = await db
    .select()
    .from(fileChunks)
    .where(eq(fileChunks.fileId, id))
    .orderBy(fileChunks.chunkIndex);

  const buffer = Buffer.concat(chunks.map((c) => c.data));
  return { buffer, mimeType: file.mimeType, filename: file.filename };
}

function splitChunks(buf: Buffer): Buffer[] {
  const result: Buffer[] = [];
  for (let offset = 0; offset < buf.length; offset += CHUNK_SIZE) {
    result.push(buf.subarray(offset, offset + CHUNK_SIZE));
  }
  return result.length > 0 ? result : [Buffer.alloc(0)];
}
