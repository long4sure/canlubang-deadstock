import { useState } from 'react';
import { Product } from '../../models/Product';

export function ProductDetail({ product, onBack }) {
  const photos = product?.photos?.length ? product.photos : [Product.fallback()];
  const [activePhoto, setActivePhoto] = useState(photos[0]);

  if (!product) {
    return (
      <div className="cd-empty">
        <p className="cd-empty-glyph">[ - ]</p>
        <h4>PIECE NOT FOUND.</h4>
        <button className="cd-btn-primary mt-3" onClick={onBack}>BACK TO RACK</button>
      </div>
    );
  }

  return (
    <div id="view-detail">
      <button className="cd-back-btn mb-4" onClick={onBack}>&lt;- BACK TO RACK</button>
      <div className="row g-5">
        <div className="col-md-6">
          <div className="detail-gallery">
            <div className="detail-gallery-main">
              <img src={activePhoto} alt={product.name} onError={(event) => { event.currentTarget.src = Product.fallback(); }} />
            </div>
            {photos.slice(1).map((url) => (
              <button key={url} className={`detail-gallery-thumb ${activePhoto === url ? 'active' : ''}`} onClick={() => setActivePhoto(url)}>
                <img src={url} alt={`${product.name} thumbnail`} onError={(event) => { event.currentTarget.src = Product.fallback(); }} />
              </button>
            ))}
          </div>
        </div>
        <div className="col-md-6 d-flex flex-column justify-content-center gap-3">
          <p className="cd-section-sub">{product.category}</p>
          <h2 className="cd-section-title detail-title">{product.name}</h2>
          <p className="detail-price">{product.formattedPrice}</p>
          <div className="d-flex gap-2 flex-wrap">
            <span className={`detail-tag ${product.conditionClass()}`}>{product.condition}</span>
            <span className="detail-tag muted-detail-tag">SIZE {product.size}</span>
            <span className="detail-tag stock-detail-tag">{product.stock > 0 ? `${product.stock} LEFT` : 'SOLD OUT'}</span>
          </div>
          <p className="detail-desc">{product.description || 'No description provided.'}</p>
          <div className="seller-card">
            <p className="seller-card-title">- CONTACT THE SELLER</p>
            {product.seller_name && <div className="seller-detail-row"><span className="seller-detail-icon">BY</span><span className="seller-detail-text">{product.seller_name}</span></div>}
            {product.seller_contact && <div className="seller-detail-row"><span className="seller-detail-icon">PH</span><a href={`tel:${product.seller_contact}`}>{product.seller_contact}</a></div>}
            {product.seller_email && <div className="seller-detail-row"><span className="seller-detail-icon">@</span><a href={`mailto:${product.seller_email}`}>{product.seller_email}</a></div>}
          </div>
          {product.seller_facebook && product.isAvailable ? (
            <a href={product.seller_facebook} target="_blank" rel="noopener noreferrer" className="cd-fb-btn">COP THIS ON FACEBOOK -&gt;</a>
          ) : (
            !product.isAvailable && <button className="cd-btn-primary w-100" disabled>SOLD OUT</button>
          )}
        </div>
      </div>
    </div>
  );
}
