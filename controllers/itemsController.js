const pool = require('../db/pool');

// Helper to get categories, locations, suppliers for forms
async function getFormData() {
  const [cats, locs, sups] = await Promise.all([
    pool.query('SELECT * FROM categories ORDER BY name'),
    pool.query('SELECT * FROM locations ORDER BY name'),
    pool.query('SELECT * FROM suppliers ORDER BY name'),
  ]);
  return { categories: cats.rows, locations: locs.rows, suppliers: sups.rows };
}

exports.listItems = async (req, res) => {
  const { category, location, search, low_stock } = req.query;
  let query = `
    SELECT i.*, c.name AS category_name, c.icon AS category_icon,
           l.name AS location_name, s.name AS supplier_name
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN locations l ON i.location_id = l.id
    LEFT JOIN suppliers s ON i.supplier_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (category) { params.push(category); query += ` AND i.category_id = $${params.length}`; }
  if (location) { params.push(location); query += ` AND i.location_id = $${params.length}`; }
  if (search) { params.push(`%${search}%`); query += ` AND (i.name ILIKE $${params.length} OR i.description ILIKE Ksh${params.length})`; }
  if (low_stock === '1') query += ` AND i.quantity <= i.reorder_threshold`;

  query += ' ORDER BY i.name';

  const { rows: items } = await pool.query(query, params);
  const formData = await getFormData();

  res.render('items/index', {
    items, ...formData,
    filters: { category, location, search, low_stock },
    title: 'Farm Inventory',
  });
};

exports.showItem = async (req, res) => {
  const { rows } = await pool.query(`
    SELECT i.*, c.name AS category_name, c.icon AS category_icon,
           l.name AS location_name, l.type AS location_type,
           s.name AS supplier_name, s.contact_email, s.contact_phone
    FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN locations l ON i.location_id = l.id
    LEFT JOIN suppliers s ON i.supplier_id = s.id
    WHERE i.id = $1
  `, [req.params.id]);

  if (!rows.length) return res.status(404).render('404', { title: 'Not Found' });
  res.render('items/show', { item: rows[0], title: rows[0].name });
};

exports.newItemForm = async (req, res) => {
  const formData = await getFormData();
  res.render('items/form', { item: null, ...formData, title: 'Add Item', action: '/items', method: 'POST' });
};

exports.createItem = async (req, res) => {
  const { name, description, quantity, unit, unit_price, category_id, location_id, supplier_id, reorder_threshold, notes } = req.body;
  const { rows } = await pool.query(`
    INSERT INTO items (name, description, quantity, unit, unit_price, category_id, location_id, supplier_id, reorder_threshold, notes)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id
  `, [name, description, quantity, unit, unit_price || 0, category_id || null, location_id || null, supplier_id || null, reorder_threshold || 10, notes]);
  res.redirect(`/items/${rows[0].id}`);
};

exports.editItemForm = async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM items WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).render('404', { title: 'Not Found' });
  const formData = await getFormData();
  res.render('items/form', {
    item: rows[0], ...formData, title: `Edit: ${rows[0].name}`,
    action: `/items/${rows[0].id}?_method=PUT`, method: 'POST'
  });
};

exports.updateItem = async (req, res) => {
  const { name, description, quantity, unit, unit_price, category_id, location_id, supplier_id, reorder_threshold, notes } = req.body;
  await pool.query(`
    UPDATE items SET name=$1, description=$2, quantity=$3, unit=$4, unit_price=$5,
      category_id=$6, location_id=$7, supplier_id=$8, reorder_threshold=$9, notes=$10, updated_at=NOW()
    WHERE id=$11
  `, [name, description, quantity, unit, unit_price || 0, category_id || null, location_id || null, supplier_id || null, reorder_threshold || 10, notes, req.params.id]);
  res.redirect(`/items/${req.params.id}`);
};

exports.deleteItem = async (req, res) => {
  await pool.query('DELETE FROM items WHERE id = $1', [req.params.id]);
  res.redirect('/items');
};
