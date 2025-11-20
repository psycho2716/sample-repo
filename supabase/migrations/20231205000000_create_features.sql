-- Create Features Table
-- This migration creates the features table for managing application features

-- Features Table
CREATE TABLE IF NOT EXISTS features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon_name TEXT NOT NULL,
    icon_color TEXT NOT NULL DEFAULT 'text-neon-green',
    href TEXT NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT false,
    coming_soon BOOLEAN NOT NULL DEFAULT false,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    generation_cost INTEGER DEFAULT 1820
);

-- Column Comments
COMMENT ON COLUMN features.generation_cost IS 'Generation points cost for this feature. Default is 1820 points per generation.';

-- Enable RLS
ALTER TABLE features ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access to features" ON features;

DROP POLICY IF EXISTS "Allow admin users to manage features" ON features;

CREATE POLICY "Allow public read access to features" ON features FOR
SELECT USING (true);

CREATE POLICY "Allow admin users to manage features" ON features FOR ALL USING (
    EXISTS (
        SELECT 1
        FROM admin_users
        WHERE
            admin_users.user_id = auth.uid ()
    )
);

-- Trigger: Update updated_at timestamp
DROP TRIGGER IF EXISTS update_features_updated_at ON features;

CREATE TRIGGER update_features_updated_at
    BEFORE UPDATE ON features
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert initial features data
INSERT INTO
    features (
        id,
        title,
        description,
        icon_name,
        icon_color,
        href,
        is_available,
        coming_soon,
        display_order,
        created_at,
        updated_at,
        generation_cost
    )
VALUES (
        '362baf6a-d98b-4e18-a9f0-3e1cd3c40acc',
        'TOS & Exam Generator',
        'Generate comprehensive Table of Specifications and exam questions with AI-powered analysis based on Bloom''s Taxonomy.',
        'document-text',
        'text-neon-green',
        '/tos-generator',
        true,
        false,
        1,
        '2025-10-11 02:50:33.09366+00',
        '2025-11-20 12:05:33.071262+00',
        1820
    ),
    (
        '6307b6d6-f458-4d4c-b243-a3c9ae9b4943',
        'Presentation Generator (Beta)',
        'Automatically transform your course syllabus into polished, week‑by‑week lecture presentations with learning objectives, structured content slides, and optional supplemental video recommendations.',
        'light-bulb',
        'text-neon-green',
        '/presentation-generator',
        true,
        false,
        2,
        '2025-10-11 06:18:01.542823+00',
        '2025-11-20 12:08:02.991495+00',
        1220
    ),
    (
        '67698a7d-2ef5-49da-a1ed-18389eb71962',
        'Quiz Generator',
        'Generate randomized, high‑quality quizzes from your lecture materials with configurable difficulty levels, balanced answer choices, and optional open‑ended questions.',
        'academic-cap',
        'text-neon-green',
        '/quiz-generator',
        true,
        false,
        3,
        '2025-10-11 02:50:33.09366+00',
        '2025-11-20 12:05:33.071262+00',
        1000
    ),
    (
        '3797bd67-75db-452e-a7ce-89360ea6cfc7',
        'Activity Generator (Beta)',
        'Design engaging, hands‑on classroom activities based on your presentations or syllabus, with clear materials lists and step‑by‑step, student‑ready instructions.',
        'puzzle-piece',
        'text-neon-green',
        '/activity-generator',
        true,
        false,
        4,
        '2025-11-16 08:18:51.442536+00',
        '2025-11-20 12:08:20.028793+00',
        1100
    ) ON CONFLICT (id) DO
UPDATE
SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    icon_color = EXCLUDED.icon_color,
    href = EXCLUDED.href,
    is_available = EXCLUDED.is_available,
    coming_soon = EXCLUDED.coming_soon,
    display_order = EXCLUDED.display_order,
    updated_at = EXCLUDED.updated_at,
    generation_cost = EXCLUDED.generation_cost;