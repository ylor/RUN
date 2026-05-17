CREATE TABLE IF NOT EXISTS link_tmp (
    url    TEXT NOT NULL PRIMARY KEY CHECK (url LIKE '%://%'),
    name   TEXT NOT NULL,
    keys   TEXT CHECK (json_type(keys) = 'array' OR keys IS NULL),
    engine TEXT CHECK ((engine LIKE '%://%' AND engine LIKE '%{s}%') OR engine IS NULL),
    color  TEXT
);


INSERT INTO link_tmp (url, name, keys, engine, color)
SELECT url, name, keys, engine, color
FROM link;


DROP TABLE link;


ALTER TABLE link_tmp RENAME TO link;


UPDATE link
SET color = LOWER(color),
    keys  = LOWER(keys)
WHERE color IS NOT LOWER(color)
   OR keys  IS NOT LOWER(keys);


-- enforce keys uniqueness on insert
DROP TRIGGER IF EXISTS link_keys_unique_insert;
CREATE TRIGGER link_keys_unique_insert
BEFORE INSERT ON link
FOR EACH ROW
WHEN NEW.keys IS NOT NULL
BEGIN
    SELECT RAISE(ABORT, 'duplicate key exists')
    WHERE EXISTS (
        SELECT 1
        FROM link, json_each(link.keys)
        WHERE LOWER(json_each.value) IN (
            SELECT LOWER(value)
            FROM json_each(NEW.keys)
        )
    );
END;

-- enforce keys uniqueness on update
DROP TRIGGER IF EXISTS link_keys_unique_update;
CREATE TRIGGER link_keys_unique_update
BEFORE UPDATE OF keys ON link
FOR EACH ROW
WHEN NEW.keys IS NOT NULL
BEGIN
    SELECT RAISE(ABORT, 'duplicate key exists')
    WHERE EXISTS (
        SELECT 1
        FROM link, json_each(link.keys)
        WHERE link.url != OLD.url
          AND LOWER(json_each.value) IN (
              SELECT LOWER(value)
              FROM json_each(NEW.keys)
          )
    );
END;


-- coerce lowercase color, keys on insert
DROP TRIGGER IF EXISTS link_lowercase_insert;
CREATE TRIGGER link_lowercase_insert
AFTER INSERT ON link
WHEN NEW.color IS NOT LOWER(NEW.color)
  OR NEW.keys  IS NOT LOWER(NEW.keys)
BEGIN
    UPDATE link
    SET color = LOWER(NEW.color),
        keys  = LOWER(NEW.keys)
    WHERE url = NEW.url;
END;

-- coerce lowercase color, keys on update
DROP TRIGGER IF EXISTS link_lowercase_update;
CREATE TRIGGER link_lowercase_update
AFTER UPDATE OF color, keys ON link
WHEN NEW.color IS NOT LOWER(NEW.color)
  OR NEW.keys  IS NOT LOWER(NEW.keys)
BEGIN
    UPDATE link
    SET color = LOWER(NEW.color),
        keys  = LOWER(NEW.keys)
    WHERE url = OLD.url;
END;