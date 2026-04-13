const crypto = require('crypto');
require('dotenv').config();

const algorithm = 'aes-256-cbc';
// Derive a proper 32-byte key from the env variable
const key = crypto.createHash('sha256').update(String(process.env.ENCRYPTION_KEY || 'default_key')).digest().slice(0, 32);

// Each file gets a unique random IV for stronger security
const encryptFile = (buffer) => {
    const iv = crypto.randomBytes(16); // Random IV per file
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    // Prepend IV to the encrypted data so we can extract it during decryption
    return Buffer.concat([iv, encrypted]);
};

const decryptFile = (buffer) => {
    // Extract the IV from the first 16 bytes
    const iv = buffer.slice(0, 16);
    const encryptedData = buffer.slice(16);
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    const decrypted = Buffer.concat([decipher.update(encryptedData), decipher.final()]);
    return decrypted;
};

const generateHash = (buffer) => {
    return crypto.createHash('sha256').update(buffer).digest('hex');
};

module.exports = { encryptFile, decryptFile, generateHash };
