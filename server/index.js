import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
const app = express();
app.set('trust proxy', 1); // behind Render's proxy: rate limit by the real client IP
const port = process.env.PORT || 3001;
// CLIENT_ORIGIN may list several sites, comma-separated; the www. twin of each https site is allowed too.
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((o) => o.trim()).filter(Boolean);
const allowed = origins.flatMap((o) => (/^https:\/\/(?!www\.)/.test(o) ? [o, o.replace('https://', 'https://www.')] : [o]));
app.use(cors({ origin: allowed }));
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'cavo-kitchen-api' }));
app.post('/api/consultations', (req, res) => {
  const { name, phone, project, note = '' } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100) return res.status(400).json({ error: 'Please enter your name.' });
  if (typeof phone !== 'string' || phone.trim().length < 7 || phone.length > 30) return res.status(400).json({ error: 'Please enter a valid phone number.' });
  if (typeof project !== 'string' || project.length > 100) return res.status(400).json({ error: 'Please select a project type.' });
  if (typeof note !== 'string' || note.length > 1500) return res.status(400).json({ error: 'Please keep your project note under 1,500 characters.' });
  console.info('Kitchen consultation inquiry received', { name: name.trim(), phone: phone.trim(), project, note: note.trim() });
  return res.status(202).json({ message: 'Thanks for reaching out. Your consultation request has been received.' });
});
// Preliminary pricing -> Telegram. Memory storage: the video never touches disk, so nothing to clean up.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 45 * 1024 * 1024, files: 1 } });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dim = (v) => { const n = parseFloat(v); return Number.isFinite(n) && n > 0 && n < 1000 ? n : null; };
// Abuse limits: 10 requests/hour per IP, and at most 3 uploads in memory at once (each can be 45 MB).
const limiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests. Please try again later or message us on WhatsApp.' } });
let active = 0;
const capacity = (_req, res, next) => {
  if (active >= 3) return res.status(503).json({ error: 'The server is busy. Please try again in a minute.' });
  active++; res.on('close', () => active--); next();
};
app.post('/api/pricing', limiter, capacity, upload.single('video'), async (req, res) => {
  if (req.body?.website) return res.json({ ok: true }); // honeypot: real visitors never see this field
  const { BOT_TOKEN, CHAT_ID } = process.env;
  if (!BOT_TOKEN || !CHAT_ID) return res.status(500).json({ error: 'Server is not configured.' });
  const name = (req.body.name || '').trim().slice(0, 100), phone = (req.body.phone || '').trim().slice(0, 50), address = (req.body.address || '').trim().slice(0, 300);
  const walls = [1, 2, 3, 4].map((n) => dim(req.body[`wall${n}`])), H = dim(req.body.height);
  if (!name || phone.length < 7 || !address || walls.includes(null) || !H) return res.status(400).json({ error: 'Please fill in all required fields.' });
  if (!req.file?.mimetype.startsWith('video/')) return res.status(400).json({ error: 'Please attach a video.' });
  const caption = `<b>🏠 New preliminary pricing request</b>\n\n<b>Name:</b> ${esc(name)}\n<b>Phone:</b> ${esc(phone)}\n<b>Address:</b> ${esc(address)}\n<b>Walls:</b> ${walls.join(' / ')} m\n<b>Ceiling height:</b> ${H} m`;
  const form = new FormData();
  form.append('chat_id', CHAT_ID); form.append('caption', caption); form.append('parse_mode', 'HTML'); form.append('supports_streaming', 'true');
  form.append('video', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname || 'room.mp4');
  try {
    const send = async () => (await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendVideo`, { method: 'POST', body: form })).json();
    let data = await send();
    // The group was upgraded to a supergroup: Telegram tells us the new id, so retry once instead of losing the request.
    const moved = data.parameters?.migrate_to_chat_id;
    if (!data.ok && moved) {
      console.error(`CHAT_ID changed to ${moved}: update CHAT_ID in the server settings`);
      form.set('chat_id', String(moved)); data = await send();
      if (data.ok) process.env.CHAT_ID = String(moved);
    }
    if (!data.ok) { console.error('Telegram error', data); return res.status(502).json({ error: 'Could not deliver your request. Please try again.' }); }
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(502).json({ error: 'Could not deliver your request. Please try again.' }); }
});
app.use((err, _req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'The video is larger than 45 MB.' });
  if (err instanceof multer.MulterError) return res.status(400).json({ error: 'The upload was not valid. Please try again.' });
  next(err);
});
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.listen(port, () => console.log(`CAVO API listening on http://localhost:${port}`));
