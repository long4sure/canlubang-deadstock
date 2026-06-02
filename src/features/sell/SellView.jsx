import { useRef, useState } from 'react';
import { categories, conditions, sizes } from '../../utils/forms';
import { uploadImage } from '../../services/cloudinaryService';

const emptyForm = {
  name: '',
  category: '',
  price: '',
  size: 'One Size',
  condition: 'Like New',
  description: '',
  contact: '',
  email: '',
  facebook: '',
};

export function SellView({ user, onAuth, onSubmit, onToast }) {
  const [form, setForm] = useState(emptyForm);
  const [photos, setPhotos] = useState(Array(6).fill(null));
  const [activeSlot, setActiveSlot] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [missing, setMissing] = useState(false);
  const fileRef = useRef(null);

  if (!user) {
    return (
      <div id="view-sell">
        <div className="text-center py-5">
          <p className="cd-empty-glyph">LOCK</p>
          <h3 className="cd-section-title">SELLERS ONLY.</h3>
          <p className="cd-section-sub mb-4">You need a seller account to drop a piece on the rack.</p>
          <button className="cd-btn-primary" onClick={onAuth}>LOG IN / SIGN UP -&gt;</button>
        </div>
      </div>
    );
  }

  if (!user.isApprovedSeller) {
    return (
      <div id="view-sell">
        <div className="text-center py-5">
          <p className="cd-empty-glyph">WAIT</p>
          <h3 className="cd-section-title">SELLER APPROVAL PENDING.</h3>
          <p className="cd-section-sub mb-4">Your account is verified, but an admin still needs to approve your seller access.</p>
          <button className="cd-btn-ghost" onClick={() => onAuth()}>ACCOUNT</button>
        </div>
      </div>
    );
  }

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const choosePhoto = (index) => {
    setActiveSlot(index);
    fileRef.current?.click();
  };

  const uploadSelectedPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || activeSlot === null) return;

    try {
      setProgress(10);
      const url = await uploadImage(file, setProgress);
      setPhotos((current) => current.map((photo, index) => (index === activeSlot ? url : photo)));
      setProgress(100);
      window.setTimeout(() => setProgress(0), 600);
    } catch (uploadError) {
      setProgress(0);
      onToast('Upload failed. Please try another image.');
    }
  };

  const submit = async () => {
    setError('');
    const uploadedPhotos = photos.filter(Boolean);
    if (!form.name || !form.category || Number.isNaN(Number(form.price))) {
      setError('Please fill in Name, Category, and Price.');
      return;
    }
    if (!form.contact || !form.email || !form.facebook) {
      setError('Contact number, email, and Facebook URL are required.');
      return;
    }
    if (uploadedPhotos.length < 1) {
      setMissing(true);
      setError('Please upload at least 1 photo.');
      return;
    }

    const ok = await onSubmit({
      name: form.name,
      category: form.category,
      price: Number(form.price),
      size: form.size,
      condition: form.condition,
      description: form.description,
      photos: uploadedPhotos,
      status: 'pending',
      stock: 1,
      seller_id: user.id,
      seller_name: user.displayName,
      seller_email: form.email,
      seller_contact: form.contact,
      seller_facebook: form.facebook,
    });

    if (!ok) setError('Submission failed. Please try again.');
  };

  return (
    <div id="view-sell">
      <h2 className="cd-section-title mb-1">DROP YOUR PIECE</h2>
      <p className="cd-section-sub mb-4">Submit for admin review - Approved items go live - Buyers hit your Facebook to cop</p>
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="cd-form-card">
            <div className="form-stamp">PENDING REVIEW</div>
            <h5 className="cd-form-section-label">ITEM DETAILS</h5>
            <div className="row g-3 mb-4">
              <div className="col-md-6"><label className="cd-label">Item Name *</label><input className="cd-input" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="e.g. Vintage Levi's 501" /></div>
              <div className="col-md-6"><label className="cd-label">Category *</label><select className="cd-input" value={form.category} onChange={(event) => update('category', event.target.value)}><option value="">- Select -</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
              <div className="col-md-4"><label className="cd-label">Price (PHP) *</label><input type="number" className="cd-input" value={form.price} onChange={(event) => update('price', event.target.value)} min="0" /></div>
              <div className="col-md-4"><label className="cd-label">Size</label><select className="cd-input" value={form.size} onChange={(event) => update('size', event.target.value)}>{sizes.map((item) => <option key={item}>{item}</option>)}</select></div>
              <div className="col-md-4"><label className="cd-label">Condition</label><select className="cd-input" value={form.condition} onChange={(event) => update('condition', event.target.value)}>{conditions.map((item) => <option key={item}>{item}</option>)}</select></div>
              <div className="col-12"><label className="cd-label">Description</label><textarea className="cd-input" rows="3" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Tell the story of this piece..." /></div>
            </div>
            <h5 className="cd-form-section-label">PHOTOS <span className="cd-label-note">(minimum 1 - max 6)</span></h5>
            <div className="photo-upload-area">
              <div className="photo-slots">
                {photos.map((photo, index) => (
                  <button key={index} className={`photo-slot ${photo ? 'filled' : ''} ${missing && index < 1 && !photo ? 'required-empty' : ''}`} onClick={() => choosePhoto(index)}>
                    {photo ? <><img src={photo} alt={`upload ${index + 1}`} /><span className="slot-remove" onClick={(event) => { event.stopPropagation(); setPhotos((current) => current.map((item, photoIndex) => photoIndex === index ? null : item)); }}>x</span></> : <span className="slot-add">+</span>}
                    <span className="slot-num">{index === 0 ? '*' : index + 1}</span>
                  </button>
                ))}
              </div>
              <p className="photo-hint">Click a slot to upload - At least 1 photo required - JPG / PNG / WEBP</p>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="d-none" onChange={uploadSelectedPhoto} />
            {progress > 0 && <div className="photo-progress"><div className="photo-progress-bar" style={{ width: `${progress}%` }} /></div>}
            <h5 className="cd-form-section-label mt-4">YOUR CONTACT INFO <span className="cd-label-note">(shown to buyers)</span></h5>
            <div className="row g-3">
              <div className="col-md-6"><label className="cd-label">Contact Number *</label><input type="tel" className="cd-input" value={form.contact} onChange={(event) => update('contact', event.target.value)} placeholder="09XX XXX XXXX" /></div>
              <div className="col-md-6"><label className="cd-label">Email *</label><input type="email" className="cd-input" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="you@email.com" /></div>
              <div className="col-12"><label className="cd-label">Facebook Profile / Page URL *</label><input type="url" className="cd-input" value={form.facebook} onChange={(event) => update('facebook', event.target.value)} placeholder="https://facebook.com/yourname" /><p className="photo-hint mt-1">Buyers will be redirected here to transact with you directly.</p></div>
            </div>
            {error && <div className="alert cd-alert mt-3">{error}</div>}
            <button className="cd-btn-primary w-100 mt-4" onClick={submit}>DROP IT FOR REVIEW -&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
}
