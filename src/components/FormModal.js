import React, { useEffect, useState } from 'react';
import { Modal, Form, Button } from 'react-bootstrap';

export default function FormModal({ show, onHide, onSave, item }) {
  const [form, setForm] = useState({ title: '', description: '' });

  useEffect(() => {
    if (item) {
      setForm({ title: item.title || '', description: item.description || '' });
    } else {
      setForm({ title: '', description: '' });
    }
  }, [item, show]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <Modal show={show} onHide={onHide} backdrop="static" centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{item ? 'Edit Item' : 'Tambah Item'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Judul</Form.Label>
            <Form.Control
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Masukkan judul"
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Deskripsi</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Tuliskan deskripsi"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Batal
          </Button>
          <Button type="submit" variant="primary">
            {item ? 'Simpan Perubahan' : 'Tambah Data'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
