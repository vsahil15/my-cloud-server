import express from 'express';
import session from 'express-session';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';
import cors from 'cors';
import multer from 'multer';
import { connectDB } from './config/db.js';
import loginRoutes from './routes/login.routes.js';

await connectDB();

const backserver = express();
backserver.use(cors({
  origin: [ 'http://localhost:5173', 'https://dipali-bakers.vercel.app'],
  credentials: true,
}));
backserver.use(express.json());
backserver.use(express.urlencoded({ extended: true }));
backserver.use(
  session({
    secret: process.env.SESSION_SECRET || 'change_this_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const upload = multer({ storage: multer.memoryStorage() });

function sanitizePathSegment(value) {
  return String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');
}

backserver.use('/api/v1/auth', loginRoutes);

backserver.get('/test-server-connection', async (req, res) => {
  const { data, error } = await supabase.storage.listBuckets();
  if (error) {
    return res.status(500).json({ success: false, smessage: error.message });
  }
  return res.json({ success: true, message: 'Connected!', buckets: data });
});

const requireAuth = (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

backserver.post('/api/upload-file', requireAuth, upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    const user = req.session.user;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'cloud_server_uploads';

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const userPath = sanitizePathSegment(user.username || user.id);
    const fileName = sanitizePathSegment(file.originalname);
    const filePath = `${userPath}/${Date.now()}_${fileName}`;
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      return res.status(500).json({ error: uploadError.message });
    }

    const { data: publicData, error: publicUrlError } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    const publicUrl = publicData?.publicUrl ?? null;
    if (publicUrlError) {
      console.warn('Supabase publicUrl error', publicUrlError.message);
    }

    return res.json({ success: true, filePath, publicUrl });
  } catch (error) {
    console.error('upload-file error', error);
    return res.status(500).json({ error: error.message || 'Upload failed' });
  }
});

const PORT = process.env.PORT || 3000;
backserver.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});