const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');

// Helper to generate readable Order Number (e.g. ALPHA-94821)
function generateOrderNumber() {
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `ALPHA-${randomNum}`;
}

// POST /api/orders
router.post('/orders', optionalAuth, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty. Cannot process order.' });
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.addressLine || !shippingAddress.city || !shippingAddress.postalCode) {
      return res.status(400).json({ success: false, message: 'Complete shipping address is required.' });
    }

    // Identify user or create guest reference
    let userId = req.user ? req.user.id : null;

    if (!userId) {
      // Find or create guest user
      const guestEmail = shippingAddress.email || 'guest@codealpha.com';
      let userRow = await get('SELECT id FROM users WHERE email = ?', [guestEmail.toLowerCase()]);
      if (userRow) {
        userId = userRow.id;
      } else {
        const guestResult = await run(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [shippingAddress.fullName, guestEmail.toLowerCase(), 'guest_pass_no_login', 'guest']
        );
        userId = guestResult.id;
      }
    }

    // Calculate totals server side to prevent tampering
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await get('SELECT id, name, price, stock, image_url FROM products WHERE id = ?', [item.id]);
      if (!product) {
        return res.status(400).json({ success: false, message: `Product ID ${item.id} not found.` });
      }

      const qty = Math.max(1, parseInt(item.quantity) || 1);
      const itemSubtotal = product.price * qty;
      subtotal += itemSubtotal;

      validatedItems.push({
        product_id: product.id,
        product_name: product.name,
        price: product.price,
        quantity: qty,
        image_url: product.image_url
      });
    }

    // Coupon discount logic (e.g. ALPHA10 gives 10% off)
    let discount = 0;
    if (couponCode && couponCode.toUpperCase() === 'ALPHA10') {
      discount = Math.round(subtotal * 0.10 * 100) / 100;
    }

    const tax = Math.round((subtotal - discount) * 0.08 * 100) / 100; // 8% tax
    const shippingFee = subtotal > 150 ? 0.00 : 15.00; // Free shipping over $150
    const totalAmount = Math.round((subtotal - discount + tax + shippingFee) * 100) / 100;

    const orderNumber = generateOrderNumber();
    const addressJson = JSON.stringify(shippingAddress);

    // Save order
    const orderResult = await run(
      `INSERT INTO orders (user_id, order_number, total_amount, subtotal, tax, shipping_fee, discount, status, shipping_address, payment_method)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, orderNumber, totalAmount, subtotal, tax, shippingFee, discount, 'Processing', addressJson, paymentMethod || 'Credit Card']
    );

    const orderId = orderResult.id;

    // Save order items
    for (const vItem of validatedItems) {
      await run(
        `INSERT INTO order_items (order_id, product_id, product_name, price, quantity, image_url)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, vItem.product_id, vItem.product_name, vItem.price, vItem.quantity, vItem.image_url]
      );

      // Decrement product stock
      await run(`UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?`, [vItem.quantity, vItem.product_id]);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        id: orderId,
        orderNumber,
        totalAmount,
        subtotal,
        discount,
        tax,
        shippingFee,
        status: 'Processing',
        itemsCount: validatedItems.length,
        createdAt: new Date().toISOString()
      }
    });
  } catch (err) {
    console.error('Error placing order:', err);
    res.status(500).json({ success: false, message: 'Server error processing order.' });
  }
});

// GET /api/orders (User's order history)
router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const orders = await all(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    // Attach items for each order
    for (const order of orders) {
      order.shipping_address = JSON.parse(order.shipping_address);
      order.items = await all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    }

    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    console.error('Error fetching user orders:', err);
    res.status(500).json({ success: false, message: 'Server error fetching order history.' });
  }
});

// GET /api/orders/:id
router.get('/orders/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const order = await get('SELECT * FROM orders WHERE id = ? OR order_number = ?', [id, id]);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    order.shipping_address = JSON.parse(order.shipping_address);
    const items = await all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);

    res.json({
      success: true,
      order: {
        ...order,
        items
      }
    });
  } catch (err) {
    console.error('Error fetching order detail:', err);
    res.status(500).json({ success: false, message: 'Server error fetching order details.' });
  }
});

module.exports = router;
