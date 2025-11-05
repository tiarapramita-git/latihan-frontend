import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Container, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

function Dashboard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false); // load saat fetch
  const [saving, setSaving] = useState(false);   // saat simpan
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // gunakan interceptor di api.js -> tidak perlu set headers manual
      const res = await api.get('/items');
      setItems(res.data || []);
    } catch (err) {
      console.error('Fetch items error:', err);
      const status = err.response?.status;
      if (status === 401) {
        // token invalid/expired -> hapus token dan redirect ke login
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError('Gagal mengambil data dari server.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // validasi sederhana
    if (!form.title || form.title.trim() === '') {
      alert('Judul tidak boleh kosong');
      return;
    }

    setSaving(true);
    try {
      if (editId) {
        // sesuaikan id field: bisa id atau _id
        await api.put(`/items/${editId}`, form);
      } else {
        await api.post('/items', form);
      }
      // reset form & tutup modal & refresh data
      setForm({ title: '', description: '' });
      setEditId(null);
      setShow(false);
      await fetchData();
    } catch (err) {
      console.error('Save error:', err);
      const status = err.response?.status;
      if (status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        alert(err.response?.data?.message || 'Gagal menyimpan data. Cek console/network.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus data ini?')) return;
    try {
      await api.delete(`/items/${id}`);
      await fetchData();
    } catch (err) {
      console.error('Delete error:', err);
      const status = err.response?.status;
      if (status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        alert('Gagal menghapus data.');
      }
    }
  };

  const handleEdit = (item) => {
    setForm({ title: item.title || '', description: item.description || '' });
    // gunakan id fallback ke _id jika backend Mongo
    setEditId(item.id || item._id || null);
    setShow(true);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>Dashboard</h3>
          <Button onClick={() => { setForm({ title: '', description: '' }); setEditId(null); setShow(true); }}>
            Tambah Data
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="text-center py-4"><Spinner animation="border" /></div>
        ) : (
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>No.</th>
                <th>Judul</th>
                <th>Deskripsi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan="4" className="text-center">Belum ada data</td></tr>
              ) : items.map((item, i) => (
                <tr key={item.id || item._id || i}>
                  <td>{i + 1}</td>
                  <td>{item.title}</td>
                  <td>{item.description}</td>
                  <td>
                    <Button size="sm" variant="warning" className="me-2" onClick={() => handleEdit(item)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(item.id || item._id)}>
                      Hapus
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        <Modal show={show} onHide={() => setShow(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>{editId ? 'Edit Data' : 'Tambah Data'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Judul</Form.Label>
                <Form.Control
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Deskripsi</Form.Label>
                <Form.Control
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(false)} disabled={saving}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
}

export default Dashboard;
