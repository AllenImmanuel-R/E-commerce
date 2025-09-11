import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [q, setQ] = useState('');
  const { user, logout } = useAuth();
  const { state: cartState } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState<Array<{ id?: string; label: string; type: 'product' | 'category' }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    // close suggestions on route change
    setShowSuggestions(false);
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path;

  const submitSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('search', q.trim());
    navigate(`/products?${params.toString()}`);
  };

  return (
    <nav className="bg-card border-b border-border shadow-card sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img
              src="/logo.png"
              alt="Pichavaram"
              className="h-8 w-8 object-contain"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Pichavaram
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8 ml-6">
            <Link 
              to="/" 
              className={`text-sm font-medium hover:text-primary transition-colors ${
                isActive('/') ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/products" 
              className={`text-sm font-medium hover:text-primary transition-colors ${
                isActive('/products') ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              Products
            </Link>
          </div>

          {/* Search Bar */}
          <form className="hidden md:flex flex-1 max-w-md mx-8" onSubmit={submitSearch}>
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search products..." 
                className="pl-10 bg-muted/50 border-muted-dark focus:bg-card"
                value={q}
                onChange={(e) => {
                  const value = e.target.value;
                  setQ(value);
                  const ql = value.trim().toLowerCase();
                  if (!ql) { setSuggestions([]); setShowSuggestions(false); return; }
                  // fetch product list for suggestions
                  fetch('/api/products')
                    .then(r => r.json())
                    .then((data) => {
                      const items = Array.isArray(data) ? data : data.items;
                      const prods = (items || [])
                        .filter((p: any) => p?.name?.toLowerCase().includes(ql))
                        .slice(0, 5)
                        .map((p: any) => ({ id: p._id || p.id, label: p.name, type: 'product' as const }));
                      const cats = ['Electronics','Fashion','Home & Garden','Sports','Food','Books']
                        .filter(c => c.toLowerCase().includes(ql))
                        .slice(0, 3)
                        .map(c => ({ label: c, type: 'category' as const }));
                      const seen = new Set<string>();
                      const merged = [...prods, ...cats].filter(s => {
                        if (seen.has(s.label)) return false;
                        seen.add(s.label);
                        return true;
                      });
                      setSuggestions(merged);
                      setShowSuggestions(true);
                    }).catch(() => {
                      setSuggestions([]);
                    });
                }}
                onFocus={() => setShowSuggestions(suggestions.length > 0)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
              />
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 mt-2 left-0 right-0 bg-card border border-border rounded-md shadow-lg overflow-hidden">
                  {suggestions.map((s, idx) => (
                    <button
                      key={`${s.label}-${idx}`}
                      className="w-full text-left px-3 py-2 hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setQ(s.label);
                        setShowSuggestions(false);
                        const params = new URLSearchParams();
                        params.set('search', s.label);
                        navigate(`/products?${params.toString()}`);
                      }}
                    >
                      <span className="text-xs uppercase text-muted-foreground">{s.type}</span>
                      <span className="truncate">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </form>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* Cart */}
            <Link to="/cart" className="relative">
              <Button variant="ghost" size="sm" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {cartState.items.length > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 text-xs p-0 flex items-center justify-center"
                  >
                    {cartState.items.reduce((sum, item) => sum + item.quantity, 0)}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="flex items-center space-x-2">
                <Link 
                  to={user.role === 'seller' ? '/seller-dashboard' : '/buyer-dashboard'}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <img 
                    src={user.avatar} 
                    alt={user.name}
                    className="h-8 w-8 rounded-full"
                  />
                  <span className="hidden md:block text-sm font-medium">{user.name}</span>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout}>
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <div className="flex flex-col space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search products..." 
                  className="pl-10 bg-muted/50 border-muted-dark"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') submitSearch(); }}
                />
              </div>
              <Link 
                to="/" 
                className="text-sm font-medium text-muted-foreground hover:text-primary"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                to="/products" 
                className="text-sm font-medium text-muted-foreground hover:text-primary"
                onClick={() => setIsMenuOpen(false)}
              >
                Products
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;