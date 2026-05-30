import { config } from '../config';

export class SellerProfile {
  constructor({ id, email, full_name = '', role = 'seller' }) {
    this.id = id;
    this.email = email;
    this.full_name = full_name;
    this.role = role;
  }

  get isAdmin() {
    return this.role === 'admin' || this.email === config.adminEmail;
  }

  get displayName() {
    return this.full_name || this.email?.split('@')[0] || 'seller';
  }
}
