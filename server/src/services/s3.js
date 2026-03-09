const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-west-2',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const BUCKET = process.env.S3_BUCKET || 'yellowstone-fund-documents';

// Upload a file to S3
async function uploadFile({ key, body, contentType, metadata = {} }) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: body,
    ContentType: contentType,
    Metadata: metadata,
    ServerSideEncryption: 'AES256'
  });
  await s3.send(command);
  return { key, bucket: BUCKET };
}

// Get a presigned download URL (expires in 1 hour by default)
async function getDownloadUrl(key, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key
  });
  return getSignedUrl(s3, command, { expiresIn });
}

// Get a presigned upload URL (for direct browser uploads)
async function getUploadUrl(key, contentType, expiresIn = 3600) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
    ServerSideEncryption: 'AES256'
  });
  return getSignedUrl(s3, command, { expiresIn });
}

// Delete a file from S3
async function deleteFile(key) {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET,
    Key: key
  });
  await s3.send(command);
  return { deleted: key };
}

// List files in a prefix (folder)
async function listFiles(prefix, maxKeys = 100) {
  const command = new ListObjectsV2Command({
    Bucket: BUCKET,
    Prefix: prefix,
    MaxKeys: maxKeys
  });
  const result = await s3.send(command);
  return (result.Contents || []).map(item => ({
    key: item.Key,
    size: item.Size,
    lastModified: item.LastModified
  }));
}

// Organize documents by fund structure:
// fund-documents/legal/         (PPM, LPA, subscription docs)
// fund-documents/reports/       (quarterly reports, annual reports)
// fund-documents/deals/{dealId}/ (deal memos, proformas)
// fund-documents/investors/{lpId}/ (K-1s, capital statements)
// fund-documents/market-research/ (market reports, comp analyses)
function buildKey(category, filename, subId = null) {
  const base = 'fund-documents';
  if (subId) {
    return `${base}/${category}/${subId}/${filename}`;
  }
  return `${base}/${category}/${filename}`;
}

module.exports = { uploadFile, getDownloadUrl, getUploadUrl, deleteFile, listFiles, buildKey };
