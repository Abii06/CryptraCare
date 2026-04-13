const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { auth, admin } = require('../middleware/auth');
const { encryptFile, decryptFile, generateHash } = require('../utils/crypto');
const Record = require('../models/Record');
const AuditLog = require('../models/AuditLog');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const fileHash = generateHash(req.file.buffer);
    const encryptedBuffer = encryptFile(req.file.buffer);
    const filename = Date.now() + '-' + req.file.originalname + '.enc';
    const filePath = path.join(__dirname, '../uploads', filename);

    fs.writeFileSync(filePath, encryptedBuffer);

    const newRecord = new Record({
      userId: req.user.id,
      filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileHash
    });

    await newRecord.save();

    await AuditLog.create({
      userId: req.user.id,
      action: 'UPLOAD',
      details: `Uploaded: ${req.file.originalname} | Hash: ${fileHash.substring(0, 16)}...`,
      ipAddress: req.ip
    });

    res.json(newRecord);
  } catch (err) {
    res.status(500).send('Upload error: ' + err.message);
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const records = await Record.find(query).populate('userId', 'name email');
    res.json(records);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

router.get('/download/:id', auth, async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);
    if (!record) return res.status(404).json({ msg: 'Record not found' });
    if (req.user.role !== 'admin' && record.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }

    const encryptedData = fs.readFileSync(path.join(__dirname, '../uploads', record.filename));
    const decryptedData = decryptFile(encryptedData);

    // Integrity check
    const currentHash = generateHash(decryptedData);
    if (currentHash !== record.fileHash) {
      await AuditLog.create({
        userId: req.user.id,
        action: 'INTEGRITY_FAIL',
        details: `Tamper detected on: ${record.originalName}`,
        ipAddress: req.ip
      });
      return res.status(500).json({ msg: 'Data integrity check failed! File might be tampered.' });
    }

    await AuditLog.create({
      userId: req.user.id,
      action: 'DOWNLOAD',
      details: `Downloaded: ${record.originalName} | Integrity: PASSED`,
      ipAddress: req.ip
    });

    res.setHeader('Content-Type', record.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename=${record.originalName}`);
    res.send(decryptedData);
  } catch (err) {
    res.status(500).send('Download error');
  }
});

// Audit log endpoint (admin only)
router.get('/audit-logs', auth, admin, async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100).populate('userId', 'name email');
    res.json(logs);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;
