import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import env from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRIMARY_UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const TEMP_UPLOAD_DIR = path.join(os.tmpdir(), 'krishimitra-uploads');

async function resolveWritableUploadDir() {
  try {
    await fs.mkdir(PRIMARY_UPLOAD_DIR, { recursive: true });
    return PRIMARY_UPLOAD_DIR;
  } catch {
    await fs.mkdir(TEMP_UPLOAD_DIR, { recursive: true });
    return TEMP_UPLOAD_DIR;
  }
}

export function detectImageMimeFromBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

const MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

function hasCloudinaryConfig() {
  return (
    process.env.NODE_ENV !== 'test' &&
    Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret)
  );
}

async function uploadToCloudinary(buffer, mimeType) {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'krishimitra/crops';
  const publicId = `crop_${crypto.randomUUID()}`;

  const signaturePayload = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${env.cloudinaryApiSecret}`;
  const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mimeType }), `${publicId}.${MIME_EXT[mimeType] || 'jpg'}`);
  form.append('api_key', env.cloudinaryApiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.cloudinaryCloudName}/image/upload`,
    { method: 'POST', body: form }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudinary upload failed (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return {
    storageProvider: 'cloudinary',
    storageKey: data.public_id,
    externalUrl: data.secure_url
  };
}

export async function saveCropImageBuffer(buffer, mimeType) {
  if (hasCloudinaryConfig()) {
    try {
      return await uploadToCloudinary(buffer, mimeType);
    } catch (err) {
      console.warn('[StorageAdapter] Cloudinary upload failed, falling back to local storage:', err.message);
    }
  }

  const uploadDir = await resolveWritableUploadDir();
  const ext = MIME_EXT[mimeType] || 'bin';
  const storageKey = `${crypto.randomUUID()}.${ext}`;
  const fullPath = path.join(uploadDir, storageKey);
  await fs.writeFile(fullPath, buffer);
  return { storageProvider: 'local', storageKey, externalUrl: '' };
}

export async function readCropImageBuffer(imageDoc) {
  if (imageDoc.storageProvider === 'cloudinary' && imageDoc.externalUrl) {
    const res = await fetch(imageDoc.externalUrl);
    if (!res.ok) {
      throw new Error(`Failed to fetch Cloudinary image (${res.status})`);
    }
    const arr = await res.arrayBuffer();
    return Buffer.from(arr);
  }

  const safeName = path.basename(imageDoc.storageKey);
  const primaryPath = path.join(PRIMARY_UPLOAD_DIR, safeName);
  try {
    return await fs.readFile(primaryPath);
  } catch {
    return fs.readFile(path.join(TEMP_UPLOAD_DIR, safeName));
  }
}

export async function deleteCropImageFile(storageKey) {
  if (!storageKey) return;
  const safeName = path.basename(storageKey);
  await fs.rm(path.join(PRIMARY_UPLOAD_DIR, safeName), { force: true });
  await fs.rm(path.join(TEMP_UPLOAD_DIR, safeName), { force: true });
}
