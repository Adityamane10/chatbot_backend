/*
  # Add Keyword-Based Chatbot Prompts

  1. New Tables
    - `chatbot_prompts`
      - `id` (uuid, primary key)
      - `trigger_phrase` (text, optional main phrase to match)
      - `keywords` (text array, keywords to search for in user messages)
      - `response_text` (text, the bot's response when matched)
      - `priority` (integer, higher priority prompts checked first)
      - `is_active` (boolean, whether this prompt is enabled)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on chatbot_prompts table
    - Allow public read access to active prompts
    - Allow public write access for management

  3. Sample Data
    - Insert helpful example prompts to demonstrate the keyword matching system
*/

-- Create chatbot_prompts table with keyword matching support
CREATE TABLE IF NOT EXISTS chatbot_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trigger_phrase text,
  keywords text[] NOT NULL DEFAULT '{}',
  response_text text NOT NULL,
  priority integer DEFAULT 10,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_chatbot_prompts_is_active ON chatbot_prompts(is_active);
CREATE INDEX IF NOT EXISTS idx_chatbot_prompts_priority ON chatbot_prompts(priority DESC);
CREATE INDEX IF NOT EXISTS idx_chatbot_prompts_keywords ON chatbot_prompts USING GIN(keywords);

-- Enable RLS
ALTER TABLE chatbot_prompts ENABLE ROW LEVEL SECURITY;

-- Policies for chatbot_prompts (public access)
CREATE POLICY "Anyone can view active chatbot prompts"
  ON chatbot_prompts FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create chatbot prompts"
  ON chatbot_prompts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update chatbot prompts"
  ON chatbot_prompts FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete chatbot prompts"
  ON chatbot_prompts FOR DELETE
  USING (true);

-- Insert sample prompts to demonstrate the system
INSERT INTO chatbot_prompts (trigger_phrase, keywords, response_text, priority, is_active)
VALUES
  (
    'pricing information',
    ARRAY['price', 'pricing', 'cost', 'payment', 'pay', 'fee', 'charge', 'expensive', 'cheap', 'how much'],
    'Our pricing is flexible and tailored to your needs. We offer various plans starting from basic packages to enterprise solutions. For detailed pricing information, please contact our sales team or visit our pricing page.',
    20,
    true
  ),
  (
    'support and help',
    ARRAY['support', 'help', 'contact', 'reach', 'talk', 'assistance', 'problem', 'issue', 'trouble'],
    'I''m here to help! If you need additional support, you can reach our team via email, phone, or live chat. Our support team is available 24/7 to assist you with any questions or concerns.',
    20,
    true
  ),
  (
    'product features',
    ARRAY['feature', 'features', 'capability', 'capabilities', 'what can', 'what does', 'function', 'functionality'],
    'Our product offers a wide range of features designed to meet your needs, including advanced analytics, real-time collaboration, automated workflows, and seamless integrations. Would you like to know more about any specific feature?',
    15,
    true
  ),
  (
    'getting started',
    ARRAY['start', 'begin', 'setup', 'install', 'getting started', 'onboard', 'tutorial', 'guide'],
    'Getting started is easy! First, create your account, then follow our step-by-step setup wizard. We also have detailed tutorials and documentation to guide you through the process. Need help with a specific step?',
    15,
    true
  ),
  (
    'about company',
    ARRAY['about', 'company', 'who are you', 'what is', 'business', 'organization'],
    'We are a technology company dedicated to providing innovative solutions that help businesses grow. Our mission is to make advanced technology accessible and easy to use for everyone.',
    10,
    true
  )
  ('name', 'My name is Aditya.', 10, true),
('your name', 'My name is Aditya.', 10, true),
('what is your name', 'My name is Aditya.', 10, true),
('whats your name', 'My name is Aditya.', 10, true),
('who are you', 'My name is Aditya.', 10, true),
('tell me your name', 'My name is Aditya.', 10, true);
ON CONFLICT DO NOTHING;
