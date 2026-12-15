-- Handy SQL for running the wall. Run in the Neon SQL Editor (or psql).

-- Latest memories (find something to moderate)
SELECT id, name, body, created_at FROM memories ORDER BY created_at DESC LIMIT 50;

-- Remove one memory
-- DELETE FROM memories WHERE id = 123;

-- Total reactions per moment, most popular first
SELECT moment, SUM(n) AS total_reactions
FROM reactions
GROUP BY moment
ORDER BY total_reactions DESC;

-- Most-used emoji overall
SELECT emoji, SUM(n) AS total
FROM reactions
GROUP BY emoji
ORDER BY total DESC;

-- Memories per day
SELECT date_trunc('day', created_at) AS day, COUNT(*) AS memories
FROM memories
GROUP BY 1
ORDER BY 1 DESC;
