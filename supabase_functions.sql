-- ============================================================
-- RUN THIS AFTER THE MAIN SCHEMA
-- Additional functions needed by HabitFlow
-- ============================================================

-- Increment XP function (called from client)
CREATE OR REPLACE FUNCTION increment_xp(user_id UUID, amount INTEGER)
RETURNS void AS $$
DECLARE
  new_xp INTEGER;
  new_level INTEGER;
BEGIN
  UPDATE profiles
  SET
    xp = xp + amount,
    total_completions = total_completions + 1
  WHERE id = user_id
  RETURNING xp INTO new_xp;

  -- Update level based on XP thresholds
  new_level := CASE
    WHEN new_xp >= 110000 THEN 20
    WHEN new_xp >= 96000 THEN 19
    WHEN new_xp >= 83000 THEN 18
    WHEN new_xp >= 71000 THEN 17
    WHEN new_xp >= 60000 THEN 16
    WHEN new_xp >= 50000 THEN 15
    WHEN new_xp >= 41000 THEN 14
    WHEN new_xp >= 33000 THEN 13
    WHEN new_xp >= 26000 THEN 12
    WHEN new_xp >= 20000 THEN 11
    WHEN new_xp >= 15000 THEN 10
    WHEN new_xp >= 11000 THEN 9
    WHEN new_xp >= 8000 THEN 8
    WHEN new_xp >= 5500 THEN 7
    WHEN new_xp >= 3500 THEN 6
    WHEN new_xp >= 2000 THEN 5
    WHEN new_xp >= 1000 THEN 4
    WHEN new_xp >= 500 THEN 3
    WHEN new_xp >= 250 THEN 2
    ELSE 1
  END;

  UPDATE profiles SET level = new_level WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION increment_xp(UUID, INTEGER) TO authenticated;
