// ====== BACKEND SEDERHANA UNTUK REACT KAMU ======

import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const app = express();
app.use(cors({ origin: 'http://localhost:3000' })); // izinkan React-mu mengakses API
app.use(express.json()); // supaya bisa baca body JSON

// Simpan data sementara (tanpa database dulu)
const users = [];
let items = [];

// Kunci rahasia JWT (untuk login)
const SECRET_KEY = 'rahasia-super-aman';

// REGISTER
app.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ message: 'Semua field wajib diisi.' });

  const existing = users.find(u => u.email === email);
  if (existing)
    return res.status(400).json({ message: 'Email sudah terdaftar.' });

  const hashed = await bcrypt.hash(password, 10);
  users.push({ id: users.length + 1, name, email, password: hashed });

  return res.status(201).json({ message: 'Registrasi berhasil.' });
});

//  LOGIN 
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ message: 'Email tidak ditemukan.' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: 'Password salah.' });

  const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '2h' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Middleware untuk verifikasi token
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Token diperlukan.' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid.' });
  }
}

// CRUD ITEM (harus login)
app.get('/items', authMiddleware, (req, res) => {
  res.json(items);
});

app.post('/items', authMiddleware, (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ message: 'Judul wajib diisi.' });
  const newItem = { id: items.length + 1, title, description };
  items.push(newItem);
  res.status(201).json(newItem);
});

app.put('/items/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  const index = items.findIndex(i => i.id == id);
  if (index === -1) return res.status(404).json({ message: 'Item tidak ditemukan.' });
  items[index] = { ...items[index], title, description };
  res.json(items[index]);
});

app.delete('/items/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  items = items.filter(i => i.id != id);
  res.json({ message: 'Item dihapus.' });
});

// JALANKAN SERVER
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Backend berjalan di http://localhost:${PORT}`));
