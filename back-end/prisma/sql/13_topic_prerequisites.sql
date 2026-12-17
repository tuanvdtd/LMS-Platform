-- ============================================================================
--  Bổ sung đồ thị topic tiên quyết.
--  Idempotent: chạy lại (prisma db execute --file) không sinh dòng trùng.
--  Quy ước cột của bảng ẩn Prisma: "A" = topic, "B" = topic tiên quyết.
--  Chỉ khai cạnh "thiếu thì gần như không học nổi": gợi ý theo lỗ hổng chuyển
--  hướng về topic tiên quyết đang hụt, nên cạnh lỏng lẻo sẽ đẩy học viên đi sai chỗ.
--  Cạnh của các topic đã bỏ (migration 20261217100000_trim_topics) không còn ở đây.
-- ============================================================================

-- JavaScript không cần HTML hay CSS (người học Node.js không dùng tới).
-- Phân tích dữ liệu đo thống kê và cách trình bày số liệu, không đòi Python.
DELETE FROM "_TopicPrereq" e
USING topics a, topics b
WHERE e."A" = a.id AND e."B" = b.id
  AND (a.slug, b.slug) IN (('javascript', 'css'), ('javascript', 'html'), ('data-analysis', 'python'));

INSERT INTO "_TopicPrereq" ("A", "B")
SELECT a.id, b.id
FROM (VALUES
  -- Web
  ('react', 'html'), ('angular', 'html'),
  ('angular', 'typescript'), ('fastapi', 'python'), ('aspnet-core', 'c-sharp'),
  ('web-accessibility', 'html'),
  -- Mobile
  ('google-flutter', 'dart-programming-language'), ('swiftui', 'swift'),
  ('ios-development', 'swift'), ('android-development', 'kotlin'),
  -- Ngôn ngữ
  ('spring-framework', 'java'), ('spring-framework', 'sql'), ('aspnet-core', 'sql'),
  -- AI
  ('ai-agents', 'large-language-models'), ('langchain', 'python'), ('machine-learning', 'python'),
  ('springai', 'large-language-models'), ('springai', 'spring-framework'),
  ('tensorflow', 'machine-learning'), ('pytorch', 'machine-learning'),
  ('azure-machine-learning', 'machine-learning'),
  ('mlops', 'machine-learning'), ('mlops', 'docker'), ('mlops', 'git'),
  -- Dữ liệu
  ('pandas', 'python'), ('data-science', 'python'),
  ('data-engineering', 'python'), ('data-engineering', 'sql'),
  -- Cơ sở dữ liệu
  ('sql-server', 'sql'), ('oracle-sql', 'sql'),
  -- Game
  ('unity', 'c-sharp'),
  -- Kiểm thử, kỹ thuật phần mềm
  ('pytest', 'python'), ('playwright', 'javascript'), ('playwright', 'html'), ('selenium-webdriver', 'html'),
  ('algorithms', 'data-structures'), ('system-design-interview', 'sql'), ('devops', 'git'),
  -- Chứng chỉ
  ('certified-kubernetes-application-developer-ckad', 'kubernetes'),
  ('aws-certified-solutions-architect-associate', 'amazon-aws'),
  ('cisco-ccna', 'it-networking-fundamentals'),
  -- Mạng & bảo mật
  ('network-security', 'it-networking-fundamentals'),
  ('ethical-hacking', 'it-networking-fundamentals'), ('ethical-hacking', 'linux'),
  ('it-audit', 'information-security'),
  -- Phần cứng
  ('embedded-systems', 'c-programming'),
  ('microcontroller', 'electronics'),
  -- Hệ điều hành
  ('shell-scripting', 'linux'),
  ('active-directory', 'windows-server'),
  -- No-code, thiết kế
  ('3d-animation', '3d-modeling'), ('game-texturing', '3d-modeling'),
  ('mobile-app-design', 'user-interface'),
  ('ux-writing', 'user-experience-design')
) AS e(topic, requires)
JOIN topics a ON a.slug = e.topic
JOIN topics b ON b.slug = e.requires
ON CONFLICT DO NOTHING;
