-- setting up the database
-- since the senior project will actually send the payload as JSON, I went ahead and kept it as JSON when storing in the db.

CREATE DATABASE potters_forms;

CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- This makes sure that the values should be random ids
  form_id TEXT NOT NULL,
  answers JSONB NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- I decided to store the forms in the database as well, seemed like good practice since I'm still trying to understand the backend/frontend connections
CREATE TABLE forms (
  form_id TEXT PRIMARY KEY,
  data JSONB NOT NULL
);

-- Run this to create a sample form in the database for the UI to load. Alternatively you can create a custom form from the UI
INSERT INTO forms (form_id, data) VALUES (
'testform',
'{
  "formId": "testform",
  "version": 1,
  "title": "Test Form",
  "description": "This is a test form",
  "anonymous": true,
  "participantKeys": [],
  "fields": [
    {"key": "a", "label": "Question 1 (Text)", "type": "text", "required": false, "options": [], "exclude": false},
    {"key": "b", "label": "Question 2 (Check)", "type": "boolean", "required": false, "options": [], "exclude": false},
    {"key": "c", "label": "Question 3 (Date)", "type": "date", "required": false, "options": [], "exclude": false}
  ]
}');

-- select statement to view submissions (theoretically for Potter's Wheel employees, but will actually not use a database in the final version)
SELECT * FROM submissions ORDER BY submitted_at;

