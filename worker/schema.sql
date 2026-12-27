CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  reference TEXT UNIQUE NOT NULL,
  payload TEXT NOT NULL,
  created INTEGER DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS jobs (
  order_id TEXT REFERENCES orders(id),
  channel TEXT NOT NULL,
  attempts INTEGER DEFAULT 0,
  due INTEGER DEFAULT 0,
  state TEXT DEFAULT 'pending',
  PRIMARY KEY(order_id, channel)
);
CREATE INDEX IF NOT EXISTS pending_jobs ON jobs(state,due);
