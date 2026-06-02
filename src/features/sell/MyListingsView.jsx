import { Product } from '../../models/Product';

export function MyListingsView({ listings, onSell, onMarkSold }) {
  return (
    <div id="view-mylistings">
      <div className="d-flex justify-content-between align-items-end gap-3 flex-wrap mb-4">
        <div>
          <h2 className="cd-section-title mb-1">MY PIECES</h2>
          <p className="cd-section-sub">Track submissions, live items, and sold pieces</p>
        </div>
        <button className="cd-btn-primary" onClick={onSell}>DROP A PIECE -&gt;</button>
      </div>
      {!listings.length ? (
        <div className="cd-empty">
          <p className="cd-empty-glyph">[ - ]</p>
          <h4>NO PIECES YET.</h4>
          <p>Drop your first item on the rack.</p>
          <button className="cd-btn-primary mt-3" onClick={onSell}>DROP A PIECE -&gt;</button>
        </div>
      ) : (
        listings.map((product) => (
          <div className="my-listing-card" key={product.id}>
            <img src={product.mainPhoto} alt={product.name} onError={(event) => { event.currentTarget.src = Product.fallback(); }} />
            <div className="my-listing-main">
              <p className="my-listing-name">{product.name}</p>
              <p className="cd-section-sub">{product.category} - {product.size} - {product.formattedPrice}</p>
              <p className="my-listing-note">{product.stock > 0 ? 'Available' : 'Sold'} - {product.status === 'pending' ? 'Waiting for admin review' : product.status}</p>
            </div>
            <span className={`my-listing-status ${product.statusClass()}`}>{product.status.toUpperCase()}</span>
            {product.status === 'approved' && product.stock > 0 && (
              <button className="btn-edit" onClick={() => onMarkSold(product.id)}>MARK SOLD</button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
