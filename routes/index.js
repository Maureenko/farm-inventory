const express = require('express');
const router = express.Router();
const items = require('../controllers/itemsController');
const categories = require('../controllers/categoriesController');
const locations = require('../controllers/locationsController');
const pool = require('../db/pool');

// Home dashboard
router.get('/', async (req, res) => {
  const [itemsRes, catsRes, locsRes, lowStockRes, totalValueRes] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM items'),
    pool.query('SELECT COUNT(*) FROM categories'),
    pool.query('SELECT COUNT(*) FROM locations'),
    pool.query('SELECT COUNT(*) FROM items WHERE quantity <= reorder_threshold'),
    pool.query('SELECT COALESCE(SUM(quantity * unit_price), 0) AS total FROM items'),
  ]);
  const recentItems = await pool.query(`
    SELECT i.*, c.name AS category_name, c.icon AS category_icon
    FROM items i LEFT JOIN categories c ON i.category_id = c.id
    ORDER BY i.created_at DESC LIMIT 5
  `);
  res.render('dashboard', {
    title: 'Farm Dashboard',
    stats: {
      items: itemsRes.rows[0].count,
      categories: catsRes.rows[0].count,
      locations: locsRes.rows[0].count,
      lowStock: lowStockRes.rows[0].count,
      totalValue: parseFloat(totalValueRes.rows[0].total).toFixed(2),
    },
    recentItems: recentItems.rows,
  });
});

// Items
router.get('/items', items.listItems);
router.get('/items/new', items.newItemForm);
router.get('/items/:id', items.showItem);
router.post('/items', items.createItem);
router.get('/items/:id/edit', items.editItemForm);
router.put('/items/:id', items.updateItem);
router.delete('/items/:id', items.deleteItem);

// Categories
router.get('/categories', categories.listCategories);
router.get('/categories/new', categories.newCategoryForm);
router.get('/categories/:id', categories.showCategory);
router.post('/categories', categories.createCategory);
router.get('/categories/:id/edit', categories.editCategoryForm);
router.put('/categories/:id', categories.updateCategory);
router.delete('/categories/:id', categories.deleteCategory);

// Locations
router.get('/locations', locations.listLocations);
router.get('/locations/new', locations.newLocationForm);
router.get('/locations/:id', locations.showLocation);
router.post('/locations', locations.createLocation);
router.get('/locations/:id/edit', locations.editLocationForm);
router.put('/locations/:id', locations.updateLocation);
router.delete('/locations/:id', locations.deleteLocation);

module.exports = router;
