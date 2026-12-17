-- "A" = topic, "B" = topic tiên quyết.

-- JavaScript không cần HTML hay CSS (người học Node.js không dùng tới).
-- Phân tích dữ liệu đo thống kê và cách trình bày số liệu, không đòi Python.
DELETE FROM "_TopicPrereq" e
USING topics a, topics b
WHERE e."A" = a.id AND e."B" = b.id
  AND (a.slug, b.slug) IN (('javascript', 'css'), ('javascript', 'html'), ('data-analysis', 'python'));

INSERT INTO "_TopicPrereq" ("A", "B")
SELECT a.id, b.id
FROM (VALUES
  ('react', 'html'), ('angular', 'html'),
  ('playwright', 'javascript'), ('playwright', 'html'), ('selenium-webdriver', 'html'),
  ('spring-framework', 'sql'), ('aspnet-core', 'sql'), ('system-design-interview', 'sql'),
  ('devops', 'git'), ('mlops', 'git'),
  ('langchain', 'python'), ('machine-learning', 'python')
) AS e(topic, requires)
JOIN topics a ON a.slug = e.topic
JOIN topics b ON b.slug = e.requires
ON CONFLICT DO NOTHING;
