import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { env, hasB2 } from './env.js';

let _client = null;
export const b2 = () => {
  if (!hasB2()) return null;
  if (!_client) {
    _client = new S3Client({
      endpoint: env.B2_ENDPOINT,
      region: env.B2_REGION,
      credentials: {
        accessKeyId: env.B2_ACCESS_KEY_ID,
        secretAccessKey: env.B2_SECRET_ACCESS_KEY,
      },
      forcePathStyle: true,
    });
  }
  return _client;
};

export const uploadToB2 = async ({ key, body, contentType }) => {
  const client = b2();
  if (!client) throw new Error('Backblaze B2 not configured');
  await client.send(
    new PutObjectCommand({
      Bucket: env.B2_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return publicUrlFor(key);
};

export const publicUrlFor = (key) => {
  if (env.B2_PUBLIC_URL) {
    return `${env.B2_PUBLIC_URL.replace(/\/$/, '')}/${key}`;
  }
  const host = env.B2_ENDPOINT.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `https://${env.B2_BUCKET}.${host}/${key}`;
};
