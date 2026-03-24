import { supabase } from './config/supabase.js';

async function testPrompts() {
  console.log('Testing chatbot_prompts table...\n');

  try {
    const { data, error } = await supabase
      .from('chatbot_prompts')
      .select('trigger_phrase, keywords, response_text, priority, is_active')
      .eq('is_active', true)
      .order('priority', { ascending: false });

    if (error) {
      console.error('Error fetching prompts:', error);
      return;
    }

    console.log(`Found ${data.length} active prompts:\n`);

    data.forEach((prompt, index) => {
      console.log(`${index + 1}. ${prompt.trigger_phrase} (Priority: ${prompt.priority})`);
      console.log(`   Keywords: ${prompt.keywords.join(', ')}`);
      console.log(`   Response: ${prompt.response_text.substring(0, 80)}...`);
      console.log('');
    });

    console.log('✅ Prompts loaded successfully!');
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testPrompts();
