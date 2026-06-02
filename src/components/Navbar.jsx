import { useState } from 'react';
import { Logo } from './Logo';
import { categories as productCategories } from '../utils/forms';

const categories = ['All', ...productCategories];

export function Navbar({ user, search, onNavigate, onSearch, onFilter, onLogout }) {
  const [open, setOpen] = useState(false);
  const go = (target) => {
    setOpen(false);
    onNavigate(target);
  };
  const filter = (category) => {
    setOpen(false);
    onFilter(category);
  };
  const handleAuth = () => {
    if (user) {
      if (window.confirm('Log out?')) onLogout();
      return;
    }
    go('auth');
  };

  return (
    <nav className="cd-nav sticky-top" id="mainNav">
      <div className="container-fluid px-4 d-flex align-items-center gap-3">
        <Logo onClick={() => go('home')} />
        <button className="cd-hamburger ms-auto d-lg-none" type="button" onClick={() => setOpen((current) => !current)} aria-expanded={open} aria-controls="navMenu">
          <span /><span /><span />
        </button>
        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`} id="navMenu">
          <div className="cd-nav-links">
            <button className="cd-link nav-button" onClick={() => go('home')}>SHOP</button>
            <button className="cd-link nav-button" onClick={() => go('sell')}>SELL</button>
            {user && <button className="cd-link nav-button" onClick={() => go('mylistings')}>MY PIECES</button>}
            {user?.isAdmin && <button className="cd-link nav-button" onClick={() => go('admin')}>ADMIN</button>}
            <div className="cd-dropdown-wrap">
              <button className="cd-link nav-button">FILTER</button>
              <div className="cd-dropdown">
                {categories.map((category) => (
                  <button key={category} onClick={() => filter(category)}>
                    - {category === 'All' ? 'ALL PIECES' : category.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="cd-nav-actions">
            <div className="cd-search-wrap">
              <span className="cd-search-icon">⌕</span>
              <input
                type="text"
                className="cd-search"
                placeholder="search the rack..."
                value={search}
                onChange={(event) => onSearch(event.target.value)}
              />
            </div>
            <button className={`cd-auth-btn ${user ? 'logged-in' : ''}`} onClick={handleAuth}>
              {user ? user.displayName.toUpperCase() : 'LOG IN'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
