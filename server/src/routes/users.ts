import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { OrderModel } from '../models/Order';
import { ProductModel } from '../models/Product';

const router = Router();

// Get user statistics (total orders, total spent, reviews given)
router.get('/stats/:userId', requireAuth, async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Get orders for calculating total orders and total spent
    const orders = await OrderModel.find({ userId }).lean();
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
    
    // Get reviews given by user
    const products = await ProductModel.find({ 'reviewDetails.user': userId }).lean();
    let reviewsGiven = 0;
    
    // Count reviews by this user across all products
    products.forEach(product => {
      if (product.reviewDetails && Array.isArray(product.reviewDetails)) {
        reviewsGiven += product.reviewDetails.filter(review => review.user === userId).length;
      }
    });
    
    res.json({
      totalOrders,
      totalSpent,
      reviewsGiven,
      // We don't have a wishlist model, so we'll return 0 for now
      wishlistItems: 0
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ message: 'Failed to fetch user statistics' });
  }
});

export default router;