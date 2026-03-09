const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Base storage directory (Fly volume mount point)
const STORAGE_DIR = process.env.STORAGE_DIR || '/data/documents';

// Ensure directories exist
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// Initialize storage
ensureDir(STORAGE_DIR);

// Upload a file to local storage
async function uploadFile({ key, body, contentType, metadata = {} }) {
  const fullPath = path.join(STORAGE_DIR, key);
  ensureDir(path.dirname(fullPath));

  // Write file
  fs.writeFileSync(fullPath, body);

  // Write metadata sidecar
  const metaPath = fullPath + '.meta.json';
  fs.writeFileSync(metaPath, JSON.stringify({
    contentType,
    metadata,
    uploadedAt: new Date().toISOString(),
    size: body.length
  }));

  return { key };
}

// Get file path for download (returns local path + metadata)
async function getFilePath(key) {
  const fullPath = path.join(STORAGE_DIR, key);
  if (!fs.existsSync(fullPath)) {
    throw new Error('File not found');
  }

  let contentType = 'application/octet-stream';
  const metaPath = fullPath + '.meta.json';
  if (fs.existsSync(metaPath)) {
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    contentType = meta.contentType || contentType;
  }

  return { fullPath, contentType };
}

// Delete a file
async function deleteFile(key) {
  const fullPath = path.join(STORAGE_DIR, key);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
  const metaPath = fullPath + '.meta.json';
  if (fs.existsSync(metaPath)) {
    fs.unlinkSync(metaPath);
  }
  return { deleted: key };
}

// List files in a prefix (folder)
async function listFiles(prefix) {
  const dirPath = path.join(STORAGE_DIR, prefix);
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const files = fs.readdirSync(dirPath).filter(f => !f.endsWith('.meta.json'));
  return files.map(f => {
    const filePath = path.join(dirPath, f);
    const stats = fs.statSync(filePath);
    return {
      key: path.join(prefix, f),
      size: stats.size,
      lastModified: stats.mtime
    };
  });
}

// Build storage key (same folder structure as before)
// fund-documents/legal/
// fund-documents/reports/
// fund-documents/deals/{dealId}/
// fund-documents/investors/{lpId}/
// fund-documents/market-research/
function buildKey(category, filename, subId = null) {
  const base = 'fund-documents';
  if (subId) {
    return `${base}/${category}/${subId}/${filename}`;
  }
  return `${base}/${category}/${filename}`;
}

module.exports = { uploadFile, getFilePath, deleteFile, listFiles, buildKey };
