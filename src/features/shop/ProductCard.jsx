import { Product } from '../../models/Product';

export function ProductCard({ product, onOpen }) {
  return (
    <div className="col-6 col-md-4 col-lg-3">
      <div className="cd-card" onClick={() => onOpen(product.id)}>
        <div className="cd-card-imgs">
          <img className="primary" src={product.mainPhoto} alt={product.name} onError={(event) => { event.currentTarget.src = Product.fallback(); }} />
          <img className="secondary" src={product.hoverPhoto} alt={product.name} onError={(event) => { event.currentTarget.src = Product.fallback(); }} />
          <span className={`cd-cond-badge ${product.conditionClass()}`}>{product.condition}</span>
          {product.photos.length > 1 && <span className="cd-photo-count">1 / {product.photos.length}</span>}
          {!product.isAvailable && <div className="sold-out-tape">SOLD OUT</div>}
        </div>
        <div className="cd-card-body">
          <p className="cd-card-cat">{product.category}</p>
          <h3 className="cd-card-name">{product.name}</h3>
          <div className="cd-card-meta">
            <span className="cd-size-tag">{product.size}</span>
            <span className="cd-price">{product.formattedPrice}</span>
          </div>
          <button
            className="cd-cop-btn"
            disabled={!product.isAvailable}
            onClick={(event) => {
              event.stopPropagation();
              onOpen(product.id);
            }}
          >
            {product.isAvailable ? 'COP THIS ->' : 'SOLD OUT'}
          </button>
        </div>
      </div>
    </div>
  );
}
