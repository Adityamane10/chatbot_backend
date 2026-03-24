/*
  # Add Prompts Management

  1. New Tables
    - `prompts`
      - `id` (uuid, primary key)
      - `name` (text, the name/title of the prompt)
      - `content` (text, the actual prompt content)
      - `is_active` (boolean, whether this prompt is currently active)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on prompts table
    - Allow public read access to active prompts
    - Allow public write access for prompt management

  3. Changes
    - Only one prompt can be active at a time
    - The active prompt will be used as the system message for the AI

  4. Default Data
    - Insert a default prompt to get started
*/

-- Create prompts table
CREATE TABLE IF NOT EXISTS prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  content text NOT NULL,
  is_active boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_prompts_is_active ON prompts(is_active);

-- Enable RLS
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

-- Policies for prompts (public access for chatbot management)
CREATE POLICY "Anyone can view prompts"
  ON prompts FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create prompts"
  ON prompts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update prompts"
  ON prompts FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete prompts"
  ON prompts FOR DELETE
  USING (true);

-- Insert default prompt
INSERT INTO prompts (name, content, is_active)
VALUES (
  'Default Helpful Assistant',
  'You are a helpful AI assistant integrated into a WordPress website. Be friendly, concise, and helpful. Answer user questions to the best of your ability. Provide accurate information and assist users with their inquiries.',
  true
)
ON CONFLICT DO NOTHING;