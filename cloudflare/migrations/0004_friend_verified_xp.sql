ALTER TABLE community_profiles ADD COLUMN xp_public_to_friends INTEGER NOT NULL DEFAULT 0 CHECK (xp_public_to_friends IN (0,1));
ALTER TABLE community_profiles ADD COLUMN verified_xp INTEGER NOT NULL DEFAULT 0 CHECK (verified_xp >= 0);
ALTER TABLE community_profiles ADD COLUMN xp_updated_at TEXT;
CREATE INDEX IF NOT EXISTS community_profiles_friend_xp ON community_profiles(xp_public_to_friends,verified_xp DESC);
