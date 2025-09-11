import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Filter, Grid, List, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import ProductCard from '@/components/ProductCard';

// Mock products data - used only if API fails
const mockProducts = [
  { id: '1', name: 'Premium Wireless Headphones', price: 299.99, originalPrice: 399.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', rating: 4.8, reviews: 152, seller: 'TechGear Pro', category: 'Electronics' },
  { id: '2', name: 'Organic Cotton T-Shirt', price: 29.99, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', rating: 4.6, reviews: 89, seller: 'EcoWear', category: 'Fashion' },
  { id: '3', name: 'Smart Fitness Watch', price: 199.99, originalPrice: 249.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', rating: 4.7, reviews: 203, seller: 'FitTech', category: 'Electronics' },
  { id: '4', name: 'Artisan Coffee Beans', price: 24.99, image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop', rating: 4.9, reviews: 67, seller: 'Bean Roasters', category: 'Food' },
  { id: '5', name: 'Modern Desk Lamp', price: 89.99, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop', rating: 4.5, reviews: 34, seller: 'Home Decor Plus', category: 'Home & Garden' },
  { id: '6', name: 'Running Shoes', price: 129.99, originalPrice: 159.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', rating: 4.4, reviews: 128, seller: 'SportZone', category: 'Sports' }
];

const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Food', 'Books'];
const priceRanges = [
  { label: 'Under $25', min: 0, max: 25 },
  { label: '$25 - $50', min: 25, max: 50 },
  { label: '$50 - $100', min: 50, max: 100 },
  { label: '$100 - $200', min: 100, max: 200 },
  { label: 'Over $200', min: 200, max: Infinity }
];

const Products = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const initialSearch = params.get('search') || '';
  const initialCategory = params.get('category') || '';

  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategory ? [initialCategory] : []);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [suggestions, setSuggestions] = useState<Array<{ id?: string; label: string; type: 'product' | 'category' }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load products from API
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        const items = Array.isArray(data) ? data : data.items;
        setAllProducts(items.map((p: any) => ({
          id: p._id || p.id,
          name: p.name,
          price: p.price,
          image: p.image,
          rating: p.rating ?? 0,
          reviews: p.reviews ?? 0,
          seller: p.sellerId || 'Seller',
          category: p.category || 'General'
        })));
      } catch (e) {
        setAllProducts(mockProducts);
      }
    })();
  }, []);

  // Keep searchTerm in sync with URL param changes (e.g., from navbar)
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const urlSearch = sp.get('search') || '';
    setSearchTerm(urlSearch);
    const urlCategory = sp.get('category') || '';
    setSelectedCategories(urlCategory ? [urlCategory] : []);
  }, [location.search]);

  // Filter and search logic
  useEffect(() => {
    let filtered = [...allProducts];

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        (product.seller || '').toLowerCase().includes(q)
      );
    }

    if (selectedCategories.length > 0) {
      filtered = filtered.filter(product => selectedCategories.includes(product.category));
    }

    if (selectedPriceRange) {
      const range = priceRanges.find(r => r.label === selectedPriceRange);
      if (range) {
        filtered = filtered.filter(product => product.price >= range.min && product.price <= range.max);
      }
    }

    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        break;
      default:
        break;
    }

    setProducts(filtered);
  }, [allProducts, searchTerm, selectedCategories, selectedPriceRange, sortBy]);

  const handleCategoryChange = (category: string, checked: boolean) => {
    if (checked) {
      setSelectedCategories([...selectedCategories, category]);
    } else {
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    }
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedPriceRange('');
    setSearchTerm('');
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">All Products</h1>
          <p className="text-muted-foreground">Discover amazing products from our sellers</p>
        </div>

        {/* Search and Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products, categories, or sellers..."
              value={searchTerm}
              onChange={(e) => {
                const value = e.target.value;
                setSearchTerm(value);
                const q = value.trim().toLowerCase();
                if (!q) {
                  setSuggestions([]);
                  setShowSuggestions(false);
                  return;
                }
                const productMatches = allProducts
                  .filter(p => p.name?.toLowerCase().includes(q))
                  .slice(0, 5)
                  .map((p) => ({ id: p.id, label: p.name, type: 'product' as const }));
                const categoryMatches = categories
                  .filter(c => c.toLowerCase().includes(q))
                  .slice(0, 3)
                  .map((c) => ({ label: c, type: 'category' as const }));
                // de-duplicate by label
                const seen = new Set<string>();
                const merged = [...productMatches, ...categoryMatches].filter(s => {
                  if (seen.has(s.label)) return false;
                  seen.add(s.label);
                  return true;
                });
                setSuggestions(merged);
                setShowSuggestions(true);
              }}
              className="pl-10"
              onFocus={() => setShowSuggestions(suggestions.length > 0)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const sp = new URLSearchParams(location.search);
                  if (searchTerm.trim()) sp.set('search', searchTerm.trim()); else sp.delete('search');
                  navigate({ pathname: '/products', search: sp.toString() });
                }
              }}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 mt-2 left-0 right-0 bg-card border border-border rounded-md shadow-lg overflow-hidden">
                {suggestions.map((s, idx) => (
                  <button
                    key={`${s.label}-${idx}`}
                    className="w-full text-left px-3 py-2 hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setSearchTerm(s.label);
                      if (s.type === 'category') {
                        // toggle category filter to this one only
                        setSelectedCategories([s.label]);
                      }
                      setShowSuggestions(false);
                      const sp = new URLSearchParams(location.search);
                      sp.set('search', s.label);
                      navigate({ pathname: '/products', search: sp.toString() });
                    }}
                  >
                    <span className="text-xs uppercase text-muted-foreground">{s.type}</span>
                    <span className="truncate">{s.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex border border-border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 space-y-6`}>
            <div className="bg-card p-6 rounded-lg border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Filters</h3>
                {(selectedCategories.length > 0 || selectedPriceRange) && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear All
                  </Button>
                )}
              </div>

              {/* Categories */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-3">Categories</h4>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox
                          id={category}
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={(checked) =>
                            handleCategoryChange(category, checked as boolean)
                          }
                        />
                        <Label htmlFor={category} className="text-sm">
                          {category}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Price Range */}
                <div>
                  <h4 className="font-medium text-foreground mb-3">Price Range</h4>
                  <div className="space-y-2">
                    {priceRanges.map((range) => (
                      <div key={range.label} className="flex items-center space-x-2">
                        <Checkbox
                          id={range.label}
                          checked={selectedPriceRange === range.label}
                          onCheckedChange={(checked) =>
                            setSelectedPriceRange(checked ? range.label : '')
                          }
                        />
                        <Label htmlFor={range.label} className="text-sm">
                          {range.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {(selectedCategories.length > 0 || selectedPriceRange || searchTerm) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {searchTerm && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Search: {searchTerm}
                  </Badge>
                )}
                {selectedCategories.map((category) => (
                  <Badge key={category} variant="secondary" className="flex items-center gap-1">
                    {category}
                  </Badge>
                ))}
                {selectedPriceRange && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {selectedPriceRange}
                  </Badge>
                )}
              </div>
            )}

            {/* Results Count */}
            <div className="flex justify-between items-center mb-6">
              <p className="text-muted-foreground">
                Showing {products.length} of {allProducts.length} products
              </p>
            </div>

            {products.length > 0 ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                  : 'grid-cols-1'
              }`}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} viewMode={viewMode} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-lg mb-4">No products found</p>
                <Button onClick={clearFilters}>Clear Filters</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;