const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

let authRoutes, recordRoutes;
try {
  authRoutes = require('./routes/auth');
  console.log('[server] auth routes loaded OK');
} catch (e) {
  console.error('[server] FAILED to load auth routes:', e.message);
  process.exit(1);
}
try {
  recordRoutes = require('./routes/records');
  console.log('[server] record routes loaded OK');
} catch (e) {
  console.error('[server] FAILED to load record routes:', e.message);
  process.exit(1);
}

const bcrypt = require('bcryptjs');
const User = require('./models/User');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    // Seed admin if not exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
            name: 'Admin',
            email: 'admin@healthguard.com',
            password: hashedPassword,
            role: 'admin'
        });
        console.log('Admin user seeded');
    }
  })
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/records', recordRoutes);

// Debug: catch-all to show unmatched routes
app.use((req, res) => {
  console.log(`[404] ${req.method} ${req.originalUrl} - not matched`);
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Registered routes: /api/auth, /api/records');
});
