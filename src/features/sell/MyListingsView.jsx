import { Product } from '../../models/Product';

export function MyListingsView({ listings, onSell }) {
  return (
    <div id="view-mylistings">
      <h2 className="cd-section-title mb-1">MY PIECES</h2>
      <p className="cd-section-sub mb-4">Track your submissions</p>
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
            </div>
            <span className={`my-listing-status ${product.statusClass()}`}>{product.status.toUpperCase()}</span>
          </div>
        ))
      )}
    </div>
  );
}
