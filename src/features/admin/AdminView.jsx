import { Product } from '../../models/Product';

export function AdminView({
  activeTab,
  pending,
  inventory,
  sellers,
  onTab,
  onAdd,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  onApproveSeller,
  onSuspendSeller,
}) {
  const approved = inventory.filter((product) => product.status === 'approved');
  const pendingSellers = sellers.filter((seller) => seller.account_status === 'pending');
  const totalStock = inventory.reduce((sum, product) => sum + product.stock, 0);
  const avgPrice = inventory.length ? Math.round(inventory.reduce((sum, product) => sum + product.price, 0) / inventory.length) : 0;
  const soldOut = approved.filter((product) => product.stock === 0).length;

  return (
    <div id="view-admin">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="cd-section-title mb-1">ADMIN PANEL</h2>
          <p className="cd-section-sub">Approve sellers - Review submissions - Manage inventory</p>
        </div>
        <button className="cd-btn-primary" onClick={onAdd}>+ ADD PIECE</button>
      </div>
      <div className="cd-tabs mb-4">
        <button className={`cd-tab ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => onTab('pending')}>PENDING <span className="cd-tab-badge">{pending.length}</span></button>
        <button className={`cd-tab ${activeTab === 'sellers' ? 'active' : ''}`} onClick={() => onTab('sellers')}>SELLERS <span className="cd-tab-badge">{pendingSellers.length}</span></button>
        <button className={`cd-tab ${activeTab === 'inventory' ? 'active' : ''}`} onClick={() => onTab('inventory')}>INVENTORY</button>
      </div>
      {activeTab === 'pending' ? (
        <PendingQueue submissions={pending} onApprove={onApprove} onReject={onReject} />
      ) : activeTab === 'sellers' ? (
        <SellerQueue sellers={sellers} onApproveSeller={onApproveSeller} onSuspendSeller={onSuspendSeller} />
      ) : (
        <InventoryTable
          products={inventory}
          stats={[
            ['TOTAL ITEMS', inventory.length],
            ['APPROVED', approved.length],
            ['AVG. PRICE', Product.formatPrice(avgPrice)],
            ['SOLD OUT', soldOut],
            ['TOTAL STOCK', totalStock],
          ]}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    </div>
  );
}

function SellerQueue({ sellers, onApproveSeller, onSuspendSeller }) {
  if (!sellers.length) {
    return (
      <div className="cd-empty">
        <p className="cd-empty-glyph">[ - ]</p>
        <h4>NO SELLERS YET.</h4>
        <p>Seller registrations will show here after OTP verification.</p>
      </div>
    );
  }

  return (
    <div>
      {sellers.map((seller) => (
        <div className="seller-admin-card" key={seller.id}>
          <div className="seller-admin-main">
            <p className="pending-name">{seller.displayName}</p>
            <p className="pending-meta">{seller.email}</p>
            <p className="pending-contact">Joined {seller.created_at ? new Date(seller.created_at).toLocaleDateString() : 'recently'}</p>
          </div>
          <span className={`seller-status seller-status-${seller.account_status}`}>{seller.account_status.toUpperCase()}</span>
          <div className="d-flex gap-2 flex-wrap">
            {seller.account_status !== 'approved' && (
              <button className="btn-approve" onClick={() => onApproveSeller(seller.id)}>APPROVE</button>
            )}
            {seller.account_status !== 'suspended' && (
              <button className="btn-reject" onClick={() => onSuspendSeller(seller.id)}>SUSPEND</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function PendingQueue({ submissions, onApprove, onReject }) {
  if (!submissions.length) {
    return (
      <div className="cd-empty">
        <p className="cd-empty-glyph">[ OK ]</p>
        <h4>ALL CLEAR.</h4>
        <p>No pending submissions.</p>
      </div>
    );
  }

  return (
    <div>
      {submissions.map((product) => (
        <div className="pending-card" key={product.id}>
          <div className="pending-card-imgs">
            {product.photos.slice(0, 3).map((url) => <img key={url} src={url} alt="submission preview" onError={(event) => { event.currentTarget.src = Product.fallback(); }} />)}
          </div>
          <div className="pending-info">
            <p className="pending-name">{product.name}</p>
            <p className="pending-meta">{product.category} - {product.size} - {product.condition} - {product.formattedPrice}</p>
            <p className="pending-seller">by {product.seller_name || 'unknown'}</p>
            <p className="pending-contact">{product.seller_contact && `PH ${product.seller_contact}`} {product.seller_email && ` - ${product.seller_email}`}</p>
            {product.seller_facebook && <p className="pending-contact"><a href={product.seller_facebook} target="_blank" rel="noopener noreferrer">{product.seller_facebook}</a></p>}
            <p className="pending-meta mt-2 pending-desc">"{product.description?.slice(0, 100)}{product.description?.length > 100 ? '...' : ''}"</p>
          </div>
          <div className="d-flex flex-column gap-2 flex-shrink-0">
            <button className="btn-approve" onClick={() => onApprove(product.id)}>APPROVE</button>
            <button className="btn-reject" onClick={() => onReject(product.id)}>REJECT</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function InventoryTable({ products, stats, onEdit, onDelete }) {
  return (
    <div>
      <div className="row g-3 mb-4">
        {stats.map(([label, value]) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="stat-card">
              <p className="stat-label">{label}</p>
              <p className="stat-value">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="cd-table-wrap">
        <table className="table cd-table">
          <thead>
            <tr><th>IMG</th><th>NAME</th><th>CAT</th><th>SIZE</th><th>COND</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTIONS</th></tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td><img src={product.mainPhoto} alt={product.name} className="admin-thumb" onError={(event) => { event.currentTarget.src = Product.fallback(); }} /></td>
                <td className="admin-name-cell">{product.name}</td>
                <td>{product.category}</td>
                <td>{product.size}</td>
                <td>{product.condition}</td>
                <td className="admin-price-cell">{product.formattedPrice}</td>
                <td>{product.stock}</td>
                <td><span className={`my-listing-status ${product.statusClass()}`}>{product.status.toUpperCase()}</span></td>
                <td><div className="d-flex gap-1 flex-wrap"><button className="btn-edit" onClick={() => onEdit(product)}>EDIT</button><button className="btn-del" onClick={() => onDelete(product.id)}>DEL</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
