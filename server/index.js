import express from 'express';
import cors from 'cors';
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
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.listen(port, () => console.log(`CAVO API listening on http://localhost:${port}`));
