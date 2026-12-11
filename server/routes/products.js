const express = require('express');
const pool = require('../db');

const router = express.Router();

const SORT_OPTIONS = {
  popularity: 'review_count DESC',
  price_asc: 'price ASC',
  price_desc: 'price DESC',
  rating: 'rating DESC'
};

router.get('/', async (req, res) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      tag,
      sort
    } = req.query;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`;
      conditions.push('(LOWER(name) LIKE ? OR LOWER(brand) LIKE ?)');
      params.push(term, term);
    }

    if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
      conditions.push('category = ?');
      params.push(category.trim());
    }

    if (brand && brand.trim()) {
      const brands = brand.split(',').map((b) => b.trim()).filter(Boolean);
      if (brands.length > 0) {
        const placeholders = brands.map(() => '?').join(', ');
        conditions.push(`brand IN (${placeholders})`);
        params.push(...brands);
      }
    }

    if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      conditions.push('price >= ?');
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      conditions.push('price <= ?');
      params.push(Number(maxPrice));
    }

    if (minRating !== undefined && minRating !== '' && !Number.isNaN(Number(minRating))) {
      conditions.push('rating >= ?');
      params.push(Number(minRating));
    }

    if (tag === 'deals') {
      conditions.push('original_price > price');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.popularity;
    if (tag === 'new' && !SORT_OPTIONS[sort]) {
      orderBy = 'id DESC';
    }

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM products ${whereClause}`,
      params
    );

    const [products] = await pool.query(
      `SELECT * FROM products ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching product:', err.message);
    res.status(500).json({ message: 'Failed to fetch product' });
  }
});

module.exports = router;
