import { useEffect, useState } from 'react';
import { Modal } from '../../components/Modal';
import { categories, conditions, sizes } from '../../utils/forms';

const emptyProduct = {
  name: '',
  category: '',
  price: '',
  size: 'One Size',
  stock: 1,
  condition: 'Like New',
  image: '',
  description: '',
};

export function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(emptyProduct);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!product) {
      setForm(emptyProduct);
      return;
    }
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      size: product.size,
      stock: product.stock,
      condition: product.condition,
      image: product.mainPhoto,
      description: product.description,
    });
  }, [product]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const save = () => {
    if (!form.name || !form.category || Number.isNaN(Number(form.price)) || Number.isNaN(Number(form.stock))) {
      setError('Name, Category, Price, and Stock are required.');
      return;
    }
    onSave(product?.id || null, {
      name: form.name,
      category: form.category,
      price: Number(form.price),
      size: form.size,
      stock: Number(form.stock),
      condition: form.condition,
      photos: form.image ? [form.image] : [],
      description: form.description,
      status: 'approved',
    });
  };

  return (
    <Modal size="modal-lg" onClose={onClose}>
      <div className="modal-header">
        <h5 className="cd-modal-title">{product ? 'EDIT PIECE' : 'ADD PIECE'}</h5>
        <button className="cd-modal-close" onClick={onClose}>x</button>
      </div>
      <div className="modal-body p-4">
        <div className="row g-3">
          <div className="col-md-6"><label className="cd-label">Name *</label><input className="cd-input" value={form.name} onChange={(event) => update('name', event.target.value)} /></div>
          <div className="col-md-6"><label className="cd-label">Category *</label><select className="cd-input" value={form.category} onChange={(event) => update('category', event.target.value)}><option value="">- Select -</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="col-md-4"><label className="cd-label">Price (PHP) *</label><input type="number" className="cd-input" min="0" value={form.price} onChange={(event) => update('price', event.target.value)} /></div>
          <div className="col-md-4"><label className="cd-label">Size</label><select className="cd-input" value={form.size} onChange={(event) => update('size', event.target.value)}>{sizes.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="col-md-4"><label className="cd-label">Stock *</label><input type="number" className="cd-input" min="0" value={form.stock} onChange={(event) => update('stock', event.target.value)} /></div>
          <div className="col-md-6"><label className="cd-label">Condition</label><select className="cd-input" value={form.condition} onChange={(event) => update('condition', event.target.value)}>{conditions.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="col-md-6"><label className="cd-label">Image URL (primary)</label><input className="cd-input" value={form.image} onChange={(event) => update('image', event.target.value)} placeholder="https://..." /></div>
          <div className="col-12"><label className="cd-label">Description</label><textarea className="cd-input" rows="3" value={form.description} onChange={(event) => update('description', event.target.value)} /></div>
        </div>
        {error && <div className="alert cd-alert mt-3">{error}</div>}
      </div>
      <div className="modal-footer px-4">
        <button className="cd-btn-ghost" onClick={onClose}>CANCEL</button>
        <button className="cd-btn-primary" onClick={save}>SAVE PIECE</button>
      </div>
    </Modal>
  );
}
