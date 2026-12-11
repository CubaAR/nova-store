const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

const VALID_COUPON_CODE = 'SAVE5000';
const COUPON_DISCOUNT = 5000;
const COUPON_MIN_SUBTOTAL = 20000;
const FREE_DELIVERY_THRESHOLD = 500;
const STANDARD_DELIVERY_FEE = 49;

function evaluateCoupon(code, subtotal) {
  const normalizedCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
  const numericSubtotal = Number(subtotal);

  if (normalizedCode === VALID_COUPON_CODE && Number.isFinite(numericSubtotal) && numericSubtotal >= COUPON_MIN_SUBTOTAL) {
    return { valid: true, code: VALID_COUPON_CODE, discount: COUPON_DISCOUNT };
  }

  return { valid: false, code: normalizedCode, discount: 0 };
}

function validateCoupon(req, res) {
  const { code, subtotal } = req.body || {};
  const result = evaluateCoupon(code, subtotal);

  if (!result.valid) {
    return res.status(400).json({
      message: 'Invalid coupon code or minimum order ₹20,000 required'
    });
  }

  return res.status(200).json({
    valid: true,
    code: result.code,
    discount: result.discount
  });
}

// POST /api/orders - Place a new order
router.post('/', auth, async (req, res) => {
  const { items, shipping, couponCode, coupon } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Order items must be a non-empty array' });
  }

  for (const item of items) {
    const productId = Number(item && item.productId);
    const quantity = Number(item && item.quantity);
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ message: 'Each item must have a valid productId and positive quantity' });
    }
  }

  const shippingName = shipping && typeof shipping.name === 'string' ? shipping.name.trim() : '';
  const shippingPhone = shipping && typeof shipping.phone === 'string' ? shipping.phone.trim() : '';
  const shippingAddress = shipping && typeof shipping.address === 'string' ? shipping.address.trim() : '';

  if (!shippingName || !shippingPhone || !shippingAddress) {
    return res.status(400).json({ message: 'Shipping name, phone, and address are required' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const uniqueProductIds = [...new Set(items.map((item) => Number(item.productId)))];
    const placeholders = uniqueProductIds.map(() => '?').join(', ');
    const [productRows] = await connection.query(
      `SELECT id, name, price FROM products WHERE id IN (${placeholders})`,
      uniqueProductIds
    );

    const productsById = new Map(productRows.map((p) => [p.id, p]));
    const resolvedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);
      const product = productsById.get(productId);

      if (!product) {
        await connection.rollback();
        return res.status(400).json({ message: `Product not found: ${productId}` });
      }

      const unitPrice = Number(product.price);
      subtotal += unitPrice * quantity;

      resolvedItems.push({
        productId: product.id,
        name: product.name,
        price: unitPrice,
        quantity,
        color: item.color ? String(item.color).trim() : null,
        storage: item.storage ? String(item.storage).trim() : null
      });
    }

    const couponEval = evaluateCoupon(couponCode ?? coupon, subtotal);
    const discount = couponEval.valid ? couponEval.discount : 0;
    const appliedCoupon = couponEval.valid ? couponEval.code : null;
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    const total = subtotal - discount + deliveryFee;

    const [orderResult] = await connection.query(
      `INSERT INTO orders (
        user_id,
        subtotal,
        discount,
        delivery_fee,
        total,
        coupon_code,
        shipping_name,
        shipping_phone,
        shipping_address
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        subtotal,
        discount,
        deliveryFee,
        total,
        appliedCoupon,
        shippingName,
        shippingPhone,
        shippingAddress
      ]
    );

    const orderId = orderResult.insertId;

    const itemPlaceholders = resolvedItems.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
    const itemParams = resolvedItems.flatMap((item) => [
      orderId,
      item.productId,
      item.name,
      item.price,
      item.quantity,
      item.color,
      item.storage
    ]);

    await connection.query(
      `INSERT INTO order_items (
        order_id,
        product_id,
        product_name,
        unit_price,
        quantity,
        color,
        storage
      ) VALUES ${itemPlaceholders}`,
      itemParams
    );

    await connection.commit();

    return res.status(201).json({
      orderId,
      total,
      message: 'Order placed successfully'
    });
  } catch (err) {
    await connection.rollback();
    console.error('Create order error:', err);
    return res.status(500).json({ message: 'Failed to place order' });
  } finally {
    connection.release();
  }
});

// GET /api/orders/my - Get orders for the authenticated user
router.get('/my', auth, async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    if (orders.length === 0) {
      return res.json({ orders: [] });
    }

    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => '?').join(', ');
    const [itemRows] = await pool.query(
      `SELECT * FROM order_items WHERE order_id IN (${placeholders})`,
      orderIds
    );

    const itemsByOrderId = new Map();
    for (const item of itemRows) {
      if (!itemsByOrderId.has(item.order_id)) {
        itemsByOrderId.set(item.order_id, []);
      }
      itemsByOrderId.get(item.order_id).push(item);
    }

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: itemsByOrderId.get(order.id) || []
    }));

    return res.json({ orders: ordersWithItems });
  } catch (err) {
    console.error('Fetch user orders error:', err);
    return res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

router.validateCoupon = validateCoupon;

module.exports = router;
