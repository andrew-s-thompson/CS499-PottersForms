-- setting up the database
-- since the senior project will actually send the payload as JSON, I went ahead and kept it as JSON when storing in the db.

-- CREATE TABLE submissions (
--   id SERIAL PRIMARY KEY,
--   form_id TEXT NOT NULL,
--   answers JSONB NOT NULL,
--   submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
-- );

-- SELECT * FROM submissions ORDER BY submitted_at;
