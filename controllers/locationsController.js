const pool = require('../db/pool');

exports.listLocations = async (req, res) => {
  const { rows } = await pool.query(`
    SELECT l.*, COUNT(i.id) AS item_count
    FROM locations l
    LEFT JOIN items i ON i.location_id = l.id
    GROUP BY l.id ORDER BY l.name
  `);
  res.render('locations/index', { locations: rows, title: 'Locations' });
};

exports.showLocation = async (req, res) => {
  const locRes = await pool.query('SELECT * FROM locations WHERE id = $1', [req.params.id]);
  if (!locRes.rows.length) return res.status(404).render('404', { title: 'Not Found' });

  const { rows: items } = await pool.query(`
    SELECT i.*, c.name AS category_name, c.icon AS category_icon FROM items i
    LEFT JOIN categories c ON i.category_id = c.id
    WHERE i.location_id = $1 ORDER BY i.name
  `, [req.params.id]);

  res.render('locations/show', { location: locRes.rows[0], items, title: locRes.rows[0].name });
};

exports.newLocationForm = (req, res) => {
  res.render('locations/form', { location: null, title: 'New Location', action: '/locations', method: 'POST' });
};

exports.createLocation = async (req, res) => {
  const { name, description, type } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO locations (name, description, type) VALUES ($1,$2,$3) RETURNING id',
    [name, description, type || 'other']
  );
  res.redirect(`/locations/${rows[0].id}`);
};

exports.editLocationForm = async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM locations WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).render('404', { title: 'Not Found' });
  res.render('locations/form', {
    location: rows[0], title: `Edit: ${rows[0].name}`,
    action: `/locations/${rows[0].id}?_method=PUT`, method: 'POST'
  });
};

exports.updateLocation = async (req, res) => {
  const { name, description, type } = req.body;
  await pool.query(
    'UPDATE locations SET name=$1, description=$2, type=$3 WHERE id=$4',
    [name, description, type || 'other', req.params.id]
  );
  res.redirect(`/locations/${req.params.id}`);
};

// DELETE: Sets items' location_id to NULL
exports.deleteLocation = async (req, res) => {
  await pool.query('DELETE FROM locations WHERE id = $1', [req.params.id]);
  res.redirect('/locations');
};
