import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
const app = express();
const port = process.env.PORT || 3001;
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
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
app.post('/api/pricing', upload.single('video'), async (req, res) => {
  const { BOT_TOKEN, CHAT_ID } = process.env;
  if (!BOT_TOKEN || !CHAT_ID) return res.status(500).json({ error: 'Server is not configured.' });
  const name = (req.body.name || '').trim().slice(0, 100), phone = (req.body.phone || '').trim().slice(0, 50), address = (req.body.address || '').trim().slice(0, 300);
  const L = dim(req.body.length), W = dim(req.body.width), H = dim(req.body.height);
  if (!name || phone.length < 7 || !address || !L || !W || !H) return res.status(400).json({ error: 'Please fill in all required fields.' });
  if (!req.file?.mimetype.startsWith('video/')) return res.status(400).json({ error: 'Please attach a video.' });
  const caption = `<b>🏠 New preliminary pricing request</b>\n\n<b>Name:</b> ${esc(name)}\n<b>Phone:</b> ${esc(phone)}\n<b>Address:</b> ${esc(address)}\n<b>Room:</b> ${L} × ${W} × ${H} m\n<b>Area:</b> ${(L * W).toFixed(2)} m² · <b>Volume:</b> ${(L * W * H).toFixed(2)} m³`;
  const form = new FormData();
  form.append('chat_id', CHAT_ID); form.append('caption', caption); form.append('parse_mode', 'HTML'); form.append('supports_streaming', 'true');
  form.append('video', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname || 'room.mp4');
  try {
    const data = await (await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendVideo`, { method: 'POST', body: form })).json();
    if (!data.ok) { console.error('Telegram error', data); return res.status(502).json({ error: 'Could not deliver your request. Please try again.' }); }
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(502).json({ error: 'Could not deliver your request. Please try again.' }); }
});
app.use((err, _req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'The video is larger than 45 MB.' });
  next(err);
});
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.listen(port, () => console.log(`CAVO API listening on http://localhost:${port}`));
