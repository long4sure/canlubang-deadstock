import { useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import { AdminView } from './features/admin/AdminView';
import { DeleteModal } from './features/admin/DeleteModal';
import { ProductModal } from './features/admin/ProductModal';
import { AuthView } from './features/auth/AuthView';
import { ProductDetail } from './features/shop/ProductDetail';
import { ShopView } from './features/shop/ShopView';
import { MyListingsView } from './features/sell/MyListingsView';
import { SellView } from './features/sell/SellView';
import { SubmittedView } from './features/sell/SubmittedView';
import { SellerProfile } from './models/SellerProfile';
import { authRepository } from './services/authRepository';
import { productRepository } from './services/productRepository';

const initialFilter = { category: 'All', search: '', sort: 'default' };

export default function App() {
  const [view, setView] = useState('home');
  const [filter, setFilter] = useState(initialFilter);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [pending, setPending] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [adminTab, setAdminTab] = useState('pending');
  const [user, setUser] = useState(null);
  const [loadingShop, setLoadingShop] = useState(true);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [toast, setToast] = useState('');
  const [productModal, setProductModal] = useState({ open: false, product: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  };

  const navigate = (nextView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadProfile = async (rawUser) => {
    let profile = await authRepository.getProfile(rawUser.id);
    if (!profile) {
      await authRepository.upsertProfile(rawUser.id, rawUser.email, rawUser.user_metadata?.full_name || '');
      profile = new SellerProfile({ id: rawUser.id, email: rawUser.email, full_name: rawUser.user_metadata?.full_name || '' });
    }
    setUser(profile);
  };

  const loadShop = async () => {
    setLoadingShop(true);
    try {
      setProducts(await productRepository.getApproved());
    } catch (error) {
      showToast(error.message);
    } finally {
      setLoadingShop(false);
    }
  };

  const loadAdmin = async () => {
    if (!user?.isAdmin) {
      showToast('Admin access only. Promote this account in Supabase profiles first.');
      navigate('home');
      return;
    }
    const [pendingRows, inventoryRows, sellerRows] = await Promise.all([
      productRepository.getPending(),
      productRepository.getAll(),
      authRepository.getSellers(),
    ]);
    setPending(pendingRows);
    setInventory(inventoryRows);
    setSellers(sellerRows);
  };

  const loadMyListings = async () => {
    if (!user) {
      navigate('auth');
      return;
    }
    setMyListings(await productRepository.getBySeller(user.id));
  };

  useEffect(() => {
    loadShop();
    authRepository.getSessionUser().then((rawUser) => {
      if (rawUser) loadProfile(rawUser);
    });
    const subscription = authRepository.onAuthChange((rawUser) => {
      if (rawUser) loadProfile(rawUser);
      else setUser(null);
    });
    return () => subscription?.data?.subscription?.unsubscribe?.();
  }, []);

  useEffect(() => {
    if (view === 'admin') loadAdmin();
    if (view === 'mylistings') loadMyListings();
  }, [view, user]);

  const filteredProducts = useMemo(() => {
    const query = filter.search.trim().toLowerCase();
    const nextProducts = products.filter((product) => {
      const categoryMatch = filter.category === 'All' || product.category === filter.category;
      const searchMatch = !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);
      return categoryMatch && searchMatch;
    });

    if (filter.sort === 'price-asc') nextProducts.sort((a, b) => a.price - b.price);
    if (filter.sort === 'price-desc') nextProducts.sort((a, b) => b.price - a.price);
    if (filter.sort === 'name-asc') nextProducts.sort((a, b) => a.name.localeCompare(b.name));
    return nextProducts;
  }, [products, filter]);

  const openProduct = async (id) => {
    const product = products.find((item) => item.id === id) || await productRepository.getById(id);
    setSelectedProduct(product);
    navigate('detail');
  };

  const login = async ({ email, password }) => {
    setAuthError('');
    if (!email || !password) {
      setAuthError('Please enter email and password.');
      return false;
    }
    setAuthLoading(true);
    const { error } = await authRepository.signIn(email.trim(), password);
    setAuthLoading(false);
    if (error) {
      setAuthError(error.message);
      return false;
    }
    navigate('sell');
    return true;
  };

  const signup = async ({ fullName, email, password }) => {
    setAuthError('');
    if (!fullName || !email || !password) {
      setAuthError('Please fill in all fields.');
      return false;
    }
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return false;
    }
    setAuthLoading(true);
    const { error } = await authRepository.signUp(email.trim(), password, fullName.trim());
    setAuthLoading(false);
    if (error) {
      setAuthError(error.message);
      return false;
    }
    setPendingEmail(email.trim());
    showToast(`Code sent to ${email.trim()}`);
    return true;
  };

  const verifyOtp = async (token) => {
    if (token.length < 6 || token.length > 8) {
      setAuthError('Enter the verification code from your email.');
      return;
    }
    setAuthLoading(true);
    const { error } = await authRepository.verifyOtp(pendingEmail, token);
    setAuthLoading(false);
    if (error) {
      setAuthError('Invalid or expired code. Try again.');
      return;
    }
    setAuthError('');
    navigate('sell');
  };

  const resendOtp = async () => {
    if (!pendingEmail) return;
    const { error } = await authRepository.resendOtp(pendingEmail);
    if (error) setAuthError('Could not resend. Please try again.');
    else showToast('New code sent.');
  };

  const logout = async () => {
    await authRepository.signOut();
    setUser(null);
    navigate('home');
    showToast('Logged out.');
  };

  const submitListing = async (payload) => {
    if (!user?.isApprovedSeller) {
      showToast('Your seller account is still waiting for admin approval.');
      return false;
    }
    const result = await productRepository.create(payload);
    if (!result) return false;
    navigate('submitted');
    return true;
  };

  const markListingSold = async (id) => {
    const soldListing = await productRepository.update(id, { stock: 0 });
    if (!soldListing) {
      showToast('Could not mark this piece as sold.');
      return;
    }
    setMyListings((current) => current.map((product) => (product.id === id ? soldListing : product)));
    setProducts((current) => current.map((product) => (product.id === id ? soldListing : product)));
    showToast('Piece marked as sold.');
  };

  const saveProduct = async (id, data) => {
    if (id) {
      await productRepository.update(id, data);
      showToast('Piece updated.');
    } else {
      await productRepository.create(data);
      showToast('New piece added.');
    }
    setProductModal({ open: false, product: null });
    await loadAdmin();
    await loadShop();
  };

  const deleteProduct = async () => {
    if (!deleteTarget) return;
    await productRepository.remove(deleteTarget);
    setDeleteTarget(null);
    showToast('Piece deleted.');
    await loadAdmin();
    await loadShop();
  };

  const approveSubmission = async (id) => {
    const approved = await productRepository.update(id, { status: 'approved' });
    if (!approved) {
      showToast('Approval failed. Make sure your profile role is admin in Supabase.');
      return;
    }
    setPending((current) => current.filter((product) => product.id !== id));
    setInventory((current) => [approved, ...current.filter((product) => product.id !== id)]);
    setProducts((current) => [approved, ...current.filter((product) => product.id !== id)]);
    showToast('Listing approved and live.');
    await loadAdmin();
    await loadShop();
  };

  const rejectSubmission = async (id) => {
    const rejected = await productRepository.update(id, { status: 'rejected' });
    if (!rejected) {
      showToast('Reject failed. Make sure your profile role is admin in Supabase.');
      return;
    }
    setPending((current) => current.filter((product) => product.id !== id));
    showToast('Listing rejected.');
    await loadAdmin();
  };

  const approveSeller = async (id) => {
    const approvedSeller = await authRepository.updateSellerStatus(id, 'approved');
    if (!approvedSeller) {
      showToast('Could not approve seller.');
      return;
    }
    setSellers((current) => current.map((seller) => (seller.id === id ? approvedSeller : seller)));
    showToast('Seller approved.');
  };

  const suspendSeller = async (id) => {
    const suspendedSeller = await authRepository.updateSellerStatus(id, 'suspended');
    if (!suspendedSeller) {
      showToast('Could not suspend seller.');
      return;
    }
    setSellers((current) => current.map((seller) => (seller.id === id ? suspendedSeller : seller)));
    showToast('Seller suspended.');
  };

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Navbar
        user={user}
        search={filter.search}
        onNavigate={navigate}
        onLogout={logout}
        onSearch={(search) => {
          setFilter((current) => ({ ...current, search }));
          if (view !== 'home') navigate('home');
        }}
        onFilter={(category) => {
          setFilter((current) => ({ ...current, category, search: '' }));
          navigate('home');
        }}
      />
      {view === 'home' && <Hero onShop={() => document.getElementById('appContent')?.scrollIntoView({ behavior: 'smooth' })} />}
      <main className="container-fluid px-4 py-5" id="appContent">
        {view === 'home' && <ShopView products={filteredProducts} filter={filter} loading={loadingShop} onSort={(sort) => setFilter((current) => ({ ...current, sort }))} onOpenProduct={openProduct} />}
        {view === 'detail' && <ProductDetail product={selectedProduct} onBack={() => navigate('home')} />}
        {view === 'auth' && <AuthView onLogin={login} onSignup={signup} onVerifyOtp={verifyOtp} onResendOtp={resendOtp} pendingEmail={pendingEmail} error={authError} loading={authLoading} />}
        {view === 'sell' && <SellView user={user} onAuth={() => navigate('auth')} onSubmit={submitListing} onToast={showToast} />}
        {view === 'mylistings' && <MyListingsView listings={myListings} onSell={() => navigate('sell')} onMarkSold={markListingSold} />}
        {view === 'submitted' && <SubmittedView onHome={() => navigate('home')} onListings={() => navigate('mylistings')} />}
        {view === 'admin' && user?.isAdmin && (
          <AdminView
            activeTab={adminTab}
            pending={pending}
            inventory={inventory}
            sellers={sellers}
            onTab={setAdminTab}
            onAdd={() => setProductModal({ open: true, product: null })}
            onEdit={(product) => setProductModal({ open: true, product })}
            onDelete={setDeleteTarget}
            onApprove={approveSubmission}
            onReject={rejectSubmission}
            onApproveSeller={approveSeller}
            onSuspendSeller={suspendSeller}
          />
        )}
      </main>
      <Footer onNavigate={navigate} />
      <Toast message={toast} onClose={() => setToast('')} />
      {productModal.open && <ProductModal product={productModal.product} onClose={() => setProductModal({ open: false, product: null })} onSave={saveProduct} />}
      {deleteTarget && <DeleteModal onClose={() => setDeleteTarget(null)} onConfirm={deleteProduct} />}
    </>
  );
}
