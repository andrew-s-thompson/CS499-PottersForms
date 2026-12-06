import express from 'express';
import { readFile, writeFile } from 'node:fs/promises';
import { pool } from './db.js';


const app = express();
const PORT = 3001;
// const dataFile = new URL('./forms.json', import.meta.url);
app.use(express.json({}));

// I'm attempting to move the forms to the database instead of using a JSON file as well
// All of these functions are copied from the task-manager-2 read update and delete (and now adjusted a littel bit for the database)

// READ: return all forms
app.get('/api/forms', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM forms');
    res.json(result.rows.map(row => row.data));
} catch (error) {
    console.error(error );
    res.status(500).json({error: 'Could not read forms'});
  }
 });



// UPDATE: replace one form
app.put('/api/forms/:formId', async (req, res) => {
  const updated = req.body;
  if (updated?.formId !== req.params.formId || !Array.isArray(updated?.fields)) {
    return res.status(400).json({ error: 'Form must have a matching formId and a fields list' });
  }
  try {
    const result = await pool.query(
      'UPDATE forms SET data = $1 WHERE form_id = $2',
      [updated, req.params.formId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Form not found' });
    }
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not update form' });
  }
});



// CREATE: add one form
app.post('/api/forms', async (req, res) => {
  const created = req.body;
  if (!created?.formId || !Array.isArray(created?.fields)) {
    return res.status(400).json({ error: 'Form must have a formId and a fields list' });
  }
  try {
  const result = await pool.query(
    'INSERT INTO forms (form_id, data) VALUES ($1, $2)',
    [created.formId, created]
  );
  res.status(201).json(created);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not create form' });
  }
});

// DELETE: remove one form
app.delete('/api/forms/:formId', async (req, res) => {
  try {
    const deleted = await pool.query(
      'DELETE FROM forms WHERE form_id = $1', 
      [req.params.formId]
    );
    if (deleted.rowCount === 0) {
      return res.status(404).json({ error: 'Form not found' });
    }
    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not delete form. This is likely because responses reference the form.' });
  }
});

// the answers object from FormPage is saved here so the server doesn't have to change anything
// https://node-postgres.com/features/queries#parameterized-query

// CREATE/SUBMIT: add a form submission to the database
app.post('/api/forms/:formId/submissions', async (req, res) => {
  const answers = req.body?.answers;
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return res.status(400).json({ error: 'Submission must include an answers object' }); // here the submission stops if answers isn't set up correctly.
  }
    try {
  const result = await pool.query(
    'INSERT INTO submissions (form_id, answers) VALUES ($1, $2)  RETURNING id, form_id, submitted_at',
    [req.params.formId, req.body.answers ]
    );
    res.status(201).json(result.rows[0]);
} catch (error) {
    console.error( error);
    res.status(500).json({error: 'Could not save submission'});
  }
 });

try {
  await pool.query('SELECT 1');
  app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`);
  });
} catch (error) {
  console.error('Database connection failed:', error.message);
  process.exitCode = 1;
  await pool.end( );
}
