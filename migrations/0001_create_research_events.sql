CREATE TABLE research_events (
  id TEXT PRIMARY KEY,
  participant_code TEXT NOT NULL,
  stage TEXT NOT NULL,
  type TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  received_at TEXT NOT NULL,
  payload TEXT NOT NULL
);

CREATE INDEX research_events_by_participant ON research_events (participant_code);
