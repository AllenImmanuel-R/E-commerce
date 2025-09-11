import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Share2, ChevronLeft, Shield, Truck, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import ProductCard from '@/components/ProductCard';

// related products will be fetched from API

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [related, setRelated] = useState<any[]>([]);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) throw new Error('Failed to load product');
        const p = await res.json();
        // Build context-aware features/specs based on product category/name
        const category = p.category || 'General';
        const nameLower = (p.name || '').toLowerCase();
        const baseFeatures: string[] = [];
        const baseSpecs: Record<string, string> = {};
        if (category === 'Electronics') {
          if (nameLower.includes('headphone') || nameLower.includes('earbud')) {
            baseFeatures.push('Active Noise Cancellation', 'Bluetooth 5.x', 'Fast charging');
            baseSpecs['Connectivity'] = 'Bluetooth, USB‑C charging';
            baseSpecs['Battery'] = 'Up to 30 hours';
          } else if (nameLower.includes('cable') || nameLower.includes('usb')) {
            baseFeatures.push('Durable braided jacket', 'Fast charge compatible');
            baseSpecs['Connector'] = nameLower.includes('usb-c') ? 'USB‑C' : 'USB‑A/USB‑C';
            baseSpecs['Length'] = '2m';
            baseSpecs['Power'] = 'Up to 60W';
          } else if (nameLower.includes('monitor')) {
            baseFeatures.push('144Hz refresh rate', 'IPS panel');
            baseSpecs['Size'] = '27"';
            baseSpecs['Resolution'] = '2560×1440';
          } else {
            baseFeatures.push('Quality build', '1‑year warranty');
          }
        } else if (category === 'Fashion') {
          baseFeatures.push('Comfort fit', 'Breathable fabric');
          baseSpecs['Material'] = 'Cotton/Poly blend';
          baseSpecs['Care'] = 'Machine wash cold';
        } else if (category === 'Home & Garden') {
          baseFeatures.push('Modern design', 'Easy to clean');
          baseSpecs['Material'] = 'Durable construction';
        } else if (category === 'Sports') {
          baseFeatures.push('Lightweight', 'Performance focused');
          baseSpecs['Use'] = 'Indoor/Outdoor';
        } else if (category === 'Food') {
          baseFeatures.push('Premium ingredients');
          baseSpecs['Net Weight'] = 'See package';
        } else if (category === 'Books') {
          baseFeatures.push('Bestselling title');
          baseSpecs['Format'] = 'Paperback';
          baseSpecs['Language'] = 'English';
        }

        const mapped = {
          id: p._id || p.id,
          name: p.name,
          price: p.price,
          originalPrice: p.originalPrice,
          images: Array.isArray(p.images) && p.images.length > 0 ? p.images : [p.image],
          rating: p.rating ?? (Array.isArray(p.reviewDetails) && p.reviewDetails.length > 0
            ? (
                p.reviewDetails.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) /
                p.reviewDetails.length
              )
            : 0),
          reviews: p.reviews ?? (Array.isArray(p.reviewDetails) ? p.reviewDetails.length : 0),
          reviewDetails: Array.isArray(p.reviewDetails) ? p.reviewDetails.map((r: any) => ({
            user: r.user || 'Anonymous',
            rating: r.rating || 0,
            comment: r.comment || '',
            createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
          })) : [],
          seller: {
            id: p.sellerId || 'seller',
            name: p.sellerName || 'Seller',
            rating: 4.7,
            products: 0,
          },
          category,
          description: p.description || '',
          features: (p.features && Array.isArray(p.features) && p.features.length > 0) ? p.features : (baseFeatures.length ? baseFeatures : ['Quality build']),
          specifications: (p.specifications && Object.keys(p.specifications).length > 0) ? p.specifications : (Object.keys(baseSpecs).length ? baseSpecs : { Category: category }),
          inStock: (p.stockCount ?? 0) > 0,
          stockCount: p.stockCount ?? 0,
        };
        setProduct(mapped);
        setSelectedImage(0);
        // fetch related products from same category
        try {
          const relRes = await fetch('/api/products');
          const relData = await relRes.json();
          const items = Array.isArray(relData) ? relData : relData.items;
          const relatedItems = (items || [])
            .filter((rp: any) => (rp._id || rp.id) !== (p._id || p.id) && (rp.category || 'General') === (p.category || 'General'))
            .slice(0, 4)
            .map((rp: any) => ({
              id: rp._id || rp.id,
              name: rp.name,
              price: rp.price,
              image: Array.isArray(rp.images) && rp.images.length > 0 ? rp.images[0] : rp.image,
              rating: rp.rating ?? 0,
              reviews: rp.reviews ?? (Array.isArray(rp.reviewDetails) ? rp.reviewDetails.length : 0),
              seller: rp.sellerId || 'Seller',
              category: rp.category || 'General',
            }));
          setRelated(relatedItems);
        } catch {}
      } catch (e) {
        setProduct(null);
      }
    })();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      for (let i = 0; i < quantity; i++) {
        addToCart({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.images[0],
          sellerId: product.seller.id
        });
      }
      toast({
        title: "Added to cart",
        description: `${quantity} ${product.name}(s) added to your cart.`,
      });
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-1/4 mb-4"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="aspect-square bg-muted rounded-lg"></div>
                <div className="flex space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-20 h-20 bg-muted rounded"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded w-3/4"></div>
                <div className="h-6 bg-muted rounded w-1/2"></div>
                <div className="h-12 bg-muted rounded w-1/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-primary">Products</Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-muted">
              <img 
                src={product.images[selectedImage]} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex space-x-2 overflow-x-auto">
              {product.images.map((image: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img 
                    src={image} 
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge variant="outline" className="mb-2">{product.category}</Badge>
              <h1 className="text-3xl font-bold text-foreground mb-2">{product.name}</h1>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{product.rating}</span>
                  <span className="text-muted-foreground">({product.reviews} reviews)</span>
                </div>
                <Link to={`/seller/${product.seller.id}`} className="text-primary hover:text-primary-hover">
                  by {product.seller.name}
                </Link>
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <span className="text-3xl font-bold text-price">${product.price}</span>
                {product.originalPrice && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      ${product.originalPrice}
                    </span>
                    <Badge variant="destructive">Save {discount}%</Badge>
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {product.inStock ? `${product.stockCount} in stock` : 'Out of stock'}
              </p>
            </div>

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Features */}
            <div>
              <h3 className="font-semibold mb-3">Key Features</h3>
              <ul className="space-y-2">
                {product.features.map((feature: string, index: number) => (
                  <li key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="font-medium">Quantity:</span>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex space-x-4">
                <Button 
                  size="lg" 
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
                <Button variant="outline" size="lg">
                  <Heart className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>

              <Link to="/checkout" className="block">
                <Button variant="secondary" size="lg" className="w-full">
                  Buy Now
                </Button>
              </Link>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border">
              <div className="text-center">
                <Shield className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">1 Year Warranty</p>
              </div>
              <div className="text-center">
                <Truck className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">Free Shipping</p>
              </div>
              <div className="text-center">
                <RotateCcw className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">30-Day Returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Tabs defaultValue="specifications" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="specifications">Specifications</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({product.reviews})</TabsTrigger>
              <TabsTrigger value="seller">Seller Info</TabsTrigger>
            </TabsList>
            
            <TabsContent value="specifications" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2 border-b border-border last:border-b-0">
                        <span className="font-medium">{key}</span>
                        <span className="text-muted-foreground">{value as string}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="reviews" className="mt-6">
              <Card>
                <CardContent className="p-6 space-y-6">
                  {(() => {
                    const generated = Array.isArray(product.reviewDetails) && product.reviewDetails.length > 0
                      ? product.reviewDetails
                      : Array.from({ length: 5 }).map((_, i) => ({
                          user: `user${i + 1}@demo.com`,
                          rating: Math.max(3, Math.min(5, Math.round((product.rating || 4) + (i % 2 ? 0 : -0.5)))),
                          comment: `${product.name} ${i % 2 ? 'is a solid pick for the price' : 'delivered exactly what I needed'}. ${i === 0 ? 'Build quality feels great.' : i === 1 ? 'Shipping was fast and packaging was secure.' : ''}`.trim(),
                          createdAt: new Date(Date.now() - (i + 3) * 86400000),
                        }));
                    return generated.map((r: any, idx: number) => (
                      <div key={idx} className="border-b last:border-b-0 border-border pb-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold">
                              {(r.user || 'U')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="text-sm font-medium">{r.user || 'Anonymous'}</div>
                              <div className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</div>
                            </div>
                          </div>
                          <div className="text-sm">★ {r.rating?.toFixed ? r.rating.toFixed(1) : r.rating}</div>
                        </div>
                        <p className="text-sm text-foreground">{r.comment}</p>
                      </div>
                    ));
                  })()}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="seller" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold text-xl">
                        {product.seller.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{product.seller.name}</h3>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>★ {product.seller.rating} rating</span>
                        <span>{product.seller.products} products</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Products */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">You might also like</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;