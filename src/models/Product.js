export class Product {
  constructor(data = {}) {
    this.id = data.id;
    this.name = data.name || '';
    this.category = data.category || '';
    this.price = Number(data.price || 0);
    this.size = data.size || 'One Size';
    this.condition = data.condition || 'Good';
    this.stock = Number(data.stock ?? 1);
    this.photos = Array.isArray(data.photos) ? data.photos : [];
    this.description = data.description || '';
    this.status = data.status || 'approved';
    this.seller_name = data.seller_name || '';
    this.seller_email = data.seller_email || '';
    this.seller_contact = data.seller_contact || '';
    this.seller_facebook = data.seller_facebook || '';
    this.seller_id = data.seller_id || null;
    this.created_at = data.created_at || null;
  }

  get isAvailable() {
    return this.stock > 0 && this.status === 'approved';
  }

  get mainPhoto() {
    return this.photos[0] || Product.fallback();
  }

  get hoverPhoto() {
    return this.photos[1] || this.mainPhoto;
  }

  get formattedPrice() {
    return Product.formatPrice(this.price);
  }

  conditionClass() {
    return {
      'Like New': 'cond-like-new',
      Good: 'cond-good',
      Fair: 'cond-fair',
    }[this.condition] || 'cond-fair';
  }

  statusClass() {
    return {
      approved: 's-approved',
      pending: 's-pending',
      rejected: 's-rejected',
    }[this.status] || 's-pending';
  }

  static fallback() {
    return 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400&q=80';
  }

  static formatPrice(amount) {
    return `\u20b1${Number(amount || 0).toLocaleString()}`;
  }
}
