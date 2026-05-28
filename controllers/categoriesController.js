const pool = require('../db/pool');

exports.listCategories = async (req, res) => {
  const { rows } = await pool.query(`
    SELECT c.*, COUNT(i.id) AS item_count
    FROM categories c
    LEFT JOIN items i ON i.category_id = c.id
    GROUP BY c.id ORDER BY c.name
  `);
  res.render('categories/index', { categories: rows, title: 'Categories' });
};

exports.showCategory = async (req, res) => {
  const catRes = await pool.query('SELECT * FROM categories WHERE id = $1', [req.params.id]);
  if (!catRes.rows.length) return res.status(404).render('404', { title: 'Not Found' });

  const { rows: items } = await pool.query(`
    SELECT i.*, l.name AS location_name FROM items i
    LEFT JOIN locations l ON i.location_id = l.id
    WHERE i.category_id = $1 ORDER BY i.name
  `, [req.params.id]);

  res.render('categories/show', { category: catRes.rows[0], items, title: catRes.rows[0].name });
};

exports.newCategoryForm = (req, res) => {
  res.render('categories/form', { category: null, title: 'New Category', action: '/categories', method: 'POST' });
};

exports.createCategory = async (req, res) => {
  const { name, description, icon } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO categories (name, description, icon) VALUES ($1,$2,$3) RETURNING id',
    [name, description, icon || '🌾']
  );
  res.redirect(`/categories/${rows[0].id}`);
};

exports.editCategoryForm = async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM categories WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).render('404', { title: 'Not Found' });
  res.render('categories/form', {
    category: rows[0], title: `Edit: ${rows[0].name}`,
    action: `/categories/${rows[0].id}?_method=PUT`, method: 'POST'
  });
};

exports.updateCategory = async (req, res) => {
  const { name, description, icon } = req.body;
  await pool.query(
    'UPDATE categories SET name=$1, description=$2, icon=$3 WHERE id=$4',
    [name, description, icon || '🌾', req.params.id]
  );
  res.redirect(`/categories/${req.params.id}`);
};

// DELETE: Sets items' category_id to NULL (orphans them) rather than deleting the items
exports.deleteCategory = async (req, res) => {
  // ON DELETE SET NULL in schema handles this automatically
  await pool.query('DELETE FROM categories WHERE id = $1', [req.params.id]);
  res.redirect('/categories');
};
