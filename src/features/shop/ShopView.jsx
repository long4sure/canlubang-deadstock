import { ProductCard } from './ProductCard';

export function ShopView({ products, filter, loading, onSort, onOpenProduct }) {
  const heading = filter.category === 'All' ? 'THE RACK' : filter.category.toUpperCase();
  const subtitle = filter.search ? `Results for "${filter.search}"` : 'Browse all approved pieces';

  return (
    <div id="view-home">
      <div className="cd-section-head mb-4">
        <div>
          <h2 className="cd-section-title">{heading}</h2>
          <p className="cd-section-sub">{subtitle}</p>
        </div>
        <div className="d-flex gap-3 align-items-center flex-wrap">
          <select className="cd-select" value={filter.sort} onChange={(event) => onSort(event.target.value)}>
            <option value="default">SORT: DEFAULT</option>
            <option value="price-asc">PRICE: LOW - HIGH</option>
            <option value="price-desc">PRICE: HIGH - LOW</option>
            <option value="name-asc">NAME: A - Z</option>
          </select>
          <span className="cd-count">{products.length} piece{products.length === 1 ? '' : 's'}</span>
        </div>
      </div>
      {loading ? (
        <div className="cd-empty"><span className="cd-spinner" /> Loading the rack...</div>
      ) : products.length ? (
        <div className="row g-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onOpen={onOpenProduct} />
          ))}
        </div>
      ) : (
        <div className="cd-empty">
          <p className="cd-empty-glyph">[ - ]</p>
          <h4>NOTHING ON THE RACK.</h4>
          <p>Check back soon or drop your own piece.</p>
        </div>
      )}
    </div>
  );
}
