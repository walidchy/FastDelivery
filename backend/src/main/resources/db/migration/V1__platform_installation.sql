CREATE TABLE platform_installation (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    installed_at timestamptz NOT NULL DEFAULT current_timestamp
);
INSERT INTO platform_installation DEFAULT VALUES;
