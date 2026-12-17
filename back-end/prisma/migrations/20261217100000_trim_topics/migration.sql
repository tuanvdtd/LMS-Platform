-- Bỏ 23 topic ngoài phạm vi CNTT, trùng với topic bao trùm hoặc quá hẹp.
-- Khoá ngoại tới topics đều ON DELETE CASCADE: dừng lại nếu có topic đã được dùng, để không xoá lây dữ liệu người dùng.
DO $$
DECLARE
  slugs CONSTANT text[] := ARRAY[
    'drawing', 'digital-painting', 'procreate-ipad-app', 'affinity-designer', 'indesign',
    'autocad', 'solidworks', 'fusion-360', '3d-printing', '3d-sculpting', 'vfx-visual-effects',
    'python-scripting', 'linux-administration', 'plsql', 'unreal-engine-blueprints', 'embedded-c', 'database-management',
    'fortigate', 'proxmox-ve', 'kicad', 'circuit-design', 'plc', 'elementor'
  ];
  used text;
BEGIN
  SELECT string_agg(t.slug, ', ') INTO used
  FROM topics t
  WHERE t.slug = ANY (slugs) AND (
    EXISTS (SELECT 1 FROM course_topics x WHERE x."topicId" = t.id)
    OR EXISTS (SELECT 1 FROM user_target_topics x WHERE x."topicId" = t.id)
    OR EXISTS (SELECT 1 FROM occupation_topics x WHERE x."topicId" = t.id)
    OR EXISTS (SELECT 1 FROM post_topics x WHERE x."topicId" = t.id)
    OR EXISTS (SELECT 1 FROM skill_questions x WHERE x."topicId" = t.id)
    OR EXISTS (SELECT 1 FROM skill_attempts x WHERE x."topicId" = t.id)
    OR EXISTS (SELECT 1 FROM user_topic_skills x WHERE x."topicId" = t.id)
  );
  IF used IS NOT NULL THEN
    RAISE EXCEPTION 'Topic đang được dùng, phải chuyển dữ liệu sang topic khác trước: %', used;
  END IF;

  DELETE FROM topics WHERE slug = ANY (slugs);
END $$;
