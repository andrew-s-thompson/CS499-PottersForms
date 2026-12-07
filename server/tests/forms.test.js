import { describe, it, expect, beforeEach, afterAll } from 'vitest'; 
import request from 'supertest'; 
import { app } from '../app.js'; 
import { pool } from '../db.js'; 
  
beforeEach(async () => { 
  // Safety guard: never empty a table in any database except the test one (from task-manager-2)
  const { rows } = await pool.query('SELECT current_database() AS name'); 
  if (rows[0].name !== 'potters_forms_test') { 
    throw new Error(`Refusing to run tests on database "${rows[0].name}"`); 
  } 
  await pool.query('TRUNCATE submissions, forms');   // every test starts with an empty table 
}); 
  
afterAll(async () => { 
  await pool.end();                      // lets the test run exit 
}); 
  
const sample_form = {
  formId: 'testform', title: 'Test Form', description: 'A test form',
  anonymous: true, participantKeys: [],
  fields: [{ key: 'a', label: 'Question 1', type: 'text', required: false, options: [], exclude: false }]
};

// Helper: put a form into the database 
async function addForm(form_id = 'testform', data = sample_form) { 
  const { rows } = await pool.query( 
    'INSERT INTO forms (form_id, data) VALUES ($1, $2) RETURNING data',
    [form_id, data] 
  ); 
  return rows[0]; 
} 

// Helper: put a submission into the database (it references the form)
async function addSubmission(formId= sample_form.formId, answers = { a: 'Test answer' }) {
  const {rows} = await pool.query('INSERT INTO submissions (form_id, answers) VALUES ($1, $2) RETURNING id, form_id, answers',
    [formId, answers]
  );
  return rows[0];
}


// test normal GET fetching forms from the database
describe('GET /api/forms', () => { 
  it('returns the forms stored in the database', async () => { 
    await addForm(); 
  
    const res = await request(app).get('/api/forms'); 
  
    expect(res.statusCode).toBe(200); 
    expect(res.body).toHaveLength(1); 
    expect(res.body[0]).toMatchObject(sample_form); 
  }); 
}); 
  
// ensure that deletes are successful and remove the item from the database
describe('DELETE /api/forms/:formId', () => { 
  it('will remove a form from the form table in the database', async () => { 
    await addForm(); 
  
    const res = await request(app).delete(`/api/forms/${sample_form.formId}`); 
  
    expect(res.statusCode).toBe(204); 
    
    const {rows} = await pool.query('SELECT * FROM forms');
    expect(rows).toHaveLength(0);
  }); 
}); 

// but after the above test, also make sure that deletes don't delete forms with submissions tied back to them
describe('DELETE /api/forms/:formId', () => {
  it('will not remove a form from the database if a submission references the form', async () => {
    await addForm();
    await addSubmission();


    const res = await request(app).delete(`/api/forms/${sample_form.formId}`); 

    expect(res.statusCode).toBe(500);

    const {rows} = await pool.query('SELECT * FROM forms');
    expect(rows).toHaveLength(1);
  });
});

// Check that editing a form means that the form gets truly updated
describe('PUT /api/forms/:formId', () => {
  it('will update a form including both deleted, changed, and added fields all at once', async () => {
    await addForm();

    const edited = { ...sample_form, title: 'Edited Title', description: 'Edited description' };

    const res = await request(app)
    .put(`/api/forms/${sample_form.formId}`)
    .send(edited);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(edited);

     const { rows } = await pool.query('SELECT data FROM forms WHERE form_id = $1', [sample_form.formId]);
    expect(rows[0].data).toEqual(edited);
  });

  it('returns an error response for an unknown id', async () => {
    const res = await request(app)
    .put(`/api/forms/123456789`)
    .send({formId: '123456789', title: 'Test Form', description: 'A test form', anonymous: true, participantKeys: [], fields: [{ key: 'a', label: 'Question 1', type: 'text', required: false, options: [], exclude: false }]});
  
    expect(res.statusCode).toBe(404);
  })
});


describe('POST /api/forms', () => {
  it('will create a new form in the database', async () => {
    const res = await request(app)
    .post('/api/forms')
    .send(sample_form)

    expect(res.statusCode).toBe(201);
    const {rows } = await pool.query('SELECT * FROM forms');
    expect(rows[0].data).toEqual(sample_form);
  });

  it(`will reject forms that don't have fields`, async () => {
    const payload = { formId: 'x', title: 'X' }
    const res = await request(app)
    .post('/api/forms')
    .send(payload)

    expect(res.statusCode).toBe(400);
    
    const {rows} = await pool.query('SELECT * FROM forms');
    expect(rows).toHaveLength(0);
  });

  it('rejects a duplicate id', async () => {
    await addForm();
    const res = await request(app)
      .post('/api/forms')
      .send(sample_form);
    expect(res.statusCode).toBe(500);

    const {rows} = await pool.query('SELECT * FROM forms');
    expect(rows).toHaveLength(1);
  })
});
