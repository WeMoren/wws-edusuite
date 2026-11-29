BEGIN;

ALTER TABLE subscriptions
ADD COLUMN trial_grace_extension_days INTEGER
NOT NULL DEFAULT 0
CHECK (trial_grace_extension_days >= 0);

COMMIT;
