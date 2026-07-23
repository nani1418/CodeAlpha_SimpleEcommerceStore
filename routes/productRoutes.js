const express = require('express');
const router = express.Router();
const { all, get, run } = require('../db');
const { optionalAuth } = require('../middleware/authMiddleware');

// GET /api/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await all('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, categories });
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ success: false, message: 'Server error fetching categories.' });
  }
});

// GET /api/products
router.get('/products', async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;

    let sql = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category && category !== 'all') {
      sql += ` AND c.slug = ?`;
      params.push(category);
    }

    if (search && search.trim() !== '') {
      sql += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term);
    }

    if (minPrice) {
      sql += ` AND p.price >= ?`;
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      sql += ` AND p.price <= ?`;
      params.push(parseFloat(maxPrice));
    }

    // Sorting
    if (sort === 'price-low') {
      sql += ` ORDER BY p.price ASC`;
    } else if (sort === 'price-high') {
      sql += ` ORDER BY p.price DESC`;
    } else if (sort === 'rating') {
      sql += ` ORDER BY p.rating DESC`;
    } else if (sort === 'newest') {
      sql += ` ORDER BY p.id DESC`;
    } else {
      sql += ` ORDER BY p.rating DESC, p.id DESC`; // default featured
    }

    const products = await all(sql, params);

    // Format JSON fields
    const formattedProducts = products.map(p => ({
      ...p,
      gallery: p.gallery ? JSON.parse(p.gallery) : [p.image_url],
      specs: p.specs ? JSON.parse(p.specs) : {}
    }));

    res.json({ success: true, count: formattedProducts.length, products: formattedProducts });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ success: false, message: 'Server error fetching products.' });
  }
});

// GET /api/products/:id
router.get('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await get(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [id]
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    product.gallery = product.gallery ? JSON.parse(product.gallery) : [product.image_url];
    product.specs = product.specs ? JSON.parse(product.specs) : {};

    // Get reviews for this product
    const reviews = await all('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [id]);

    res.json({
      success: true,
      product,
      reviews
    });
  } catch (err) {
    console.error('Error fetching product details:', err);
    res.status(500).json({ success: false, message: 'Server error fetching product details.' });
  }
});

// POST /api/products/:id/reviews
router.post('/products/:id/reviews', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment, user_name } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5 stars.' });
    }

    const reviewerName = (req.user && req.user.name) || user_name || 'Anonymous Customer';

    // Insert review
    await run(
      'INSERT INTO reviews (product_id, user_name, rating, comment) VALUES (?, ?, ?, ?)',
      [id, reviewerName, parseInt(rating), comment || '']
    );

    // Update average rating and review_count for product
    const stats = await get('SELECT COUNT(*) as count, AVG(rating) as avg_rating FROM reviews WHERE product_id = ?', [id]);
    const avgRating = Math.round(stats.avg_rating * 10) / 10;
    const count = stats.count;

    await run('UPDATE products SET rating = ?, review_count = ? WHERE id = ?', [avgRating, count, id]);

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      rating: avgRating,
      review_count: count
    });
  } catch (err) {
    console.error('Error submitting review:', err);
    res.status(500).json({ success: false, message: 'Server error submitting review.' });
  }
});

module.exports = router;
