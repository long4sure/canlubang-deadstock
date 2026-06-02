export class SellerProfile {
  constructor({ id, email, full_name = '', role = 'seller', account_status = 'approved', created_at = null }) {
    this.id = id;
    this.email = email;
    this.full_name = full_name;
    this.role = role;
    this.account_status = account_status;
    this.created_at = created_at;
  }

  get isAdmin() {
    return this.role === 'admin';
  }

  get isApprovedSeller() {
    return this.isAdmin || this.account_status === 'approved';
  }

  get displayName() {
    return this.full_name || this.email?.split('@')[0] || 'seller';
  }
}
