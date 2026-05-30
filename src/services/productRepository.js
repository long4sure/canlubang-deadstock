import { Product } from '../models/Product';
import { supabase } from './supabaseClient';

class BaseRepository {
  constructor(tableName) {
    this.tableName = tableName;
  }

  query() {
    if (!supabase) throw new Error('Supabase is not configured.');
    return supabase.from(this.tableName);
  }

  handle(error, context) {
    if (error) {
      console.error(`[${this.tableName}:${context}]`, error.message);
      return false;
    }
    return true;
  }
}

export class ProductRepository extends BaseRepository {
  constructor() {
    super('listings');
  }

  async getApproved() {
    const { data, error } = await this.query().select('*').eq('status', 'approved').order('created_at', { ascending: false });
    if (!this.handle(error, 'getApproved')) return [];
    return (data || []).map((row) => new Product(row));
  }

  async getAll() {
    const { data, error } = await this.query().select('*').order('created_at', { ascending: false });
    if (!this.handle(error, 'getAll')) return [];
    return (data || []).map((row) => new Product(row));
  }

  async getById(id) {
    const { data, error } = await this.query().select('*').eq('id', id).single();
    if (!this.handle(error, 'getById')) return null;
    return data ? new Product(data) : null;
  }

  async getPending() {
    const { data, error } = await this.query().select('*').eq('status', 'pending').order('created_at', { ascending: true });
    if (!this.handle(error, 'getPending')) return [];
    return (data || []).map((row) => new Product(row));
  }

  async getBySeller(sellerId) {
    const { data, error } = await this.query().select('*').eq('seller_id', sellerId).order('created_at', { ascending: false });
    if (!this.handle(error, 'getBySeller')) return [];
    return (data || []).map((row) => new Product(row));
  }

  async create(productData) {
    const { data, error } = await this.query().insert([productData]).select().single();
    if (!this.handle(error, 'create')) return null;
    return data ? new Product(data) : null;
  }

  async update(id, changes) {
    const { data, error } = await this.query().update(changes).eq('id', id).select().single();
    if (!this.handle(error, 'update')) return null;
    return data ? new Product(data) : null;
  }

  async remove(id) {
    const { error } = await this.query().delete().eq('id', id);
    return this.handle(error, 'remove');
  }
}

export const productRepository = new ProductRepository();
