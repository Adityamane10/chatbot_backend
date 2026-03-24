import { supabase } from '../config/supabase.js';

class ChatbotService {
  constructor() {
    this.defaultResponses = {
      greeting: "Hello! How can I help you today?",
      farewell: "Goodbye! Have a great day!",
      thanks: "You're welcome! Is there anything else I can help you with?",
      default: "I understand. Could you please provide more details or rephrase your question?"
    };
  }

  // Find best matching prompt from database
  async findMatchingPrompt(userMessage) {
    try {
      const { data: prompts, error } = await supabase
        .from('chatbot_prompts')
        .select('*')
        .eq('is_active', true)
        .order('priority', { ascending: false });

      if (error) throw error;

      const messageLower = userMessage.toLowerCase();
      let bestMatch = null;
      let highestScore = 0;

      for (const prompt of prompts) {
        const keywords = prompt.keywords || [];
        let score = 0;

        // Calculate match score based on keywords
        for (const keyword of keywords) {
          if (messageLower.includes(keyword.toLowerCase())) {
            score += 10;
          }
        }

        // Check if message contains trigger phrase
        if (prompt.trigger_phrase && messageLower.includes(prompt.trigger_phrase.toLowerCase())) {
          score += 20;
        }

        // Partial word matching
        const words = messageLower.split(' ');
        for (const keyword of keywords) {
          for (const word of words) {
            if (word.includes(keyword.toLowerCase()) || keyword.toLowerCase().includes(word)) {
              score += 3;
            }
          }
        }

        if (score > highestScore) {
          highestScore = score;
          bestMatch = prompt;
        }
      }

      // Return match if score is above threshold
      if (highestScore >= 5) {
        return bestMatch.response_text;
      }

      return null;
    } catch (error) {
      console.error('Error finding matching prompt:', error);
      return null;
    }
  }

  // Check for built-in patterns
  detectIntent(message) {
    const messageLower = message.toLowerCase().trim();

    // Greeting patterns
    if (/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/.test(messageLower)) {
      return 'greeting';
    }

    // Farewell patterns
    if (/^(bye|goodbye|see you|farewell|take care)/.test(messageLower)) {
      return 'farewell';
    }

    // Thanks patterns
    if (/thank(s| you)|appreciate/.test(messageLower)) {
      return 'thanks';
    }

    return null;
  }

  // Generate response
  async generateResponse(userMessage, sessionId) {
    try {
      // Check for built-in intents first
      const intent = this.detectIntent(userMessage);
      if (intent && this.defaultResponses[intent]) {
        return this.defaultResponses[intent];
      }

      // Try to find matching prompt from database
      const matchedResponse = await this.findMatchingPrompt(userMessage);
      if (matchedResponse) {
        return matchedResponse;
      }

      // Use default response if no match found
      return this.defaultResponses.default;
    } catch (error) {
      console.error('Error generating response:', error);
      return "I'm having trouble processing your request. Please try again.";
    }
  }

  // Save message to database
  async saveMessage(conversationId, message, isBot = false) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          role: isBot ? 'assistant' : 'user',
          content: message,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving message:', error);
      throw error;
    }
  }

  // Get or create session
  async getOrCreateConversation(sessionId) {
    try {
      // Try to find existing conversation by session_id
      const { data: existingConversation, error: fetchError } = await supabase
        .from('conversations')
        .select('*')
        .eq('session_id', sessionId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existingConversation) {
        // Update the updated_at timestamp
        await supabase
          .from('conversations')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', existingConversation.id);

        return existingConversation;
      }

      // Create new conversation
      const { data: newConversation, error: createError } = await supabase
        .from('conversations')
        .insert({
          session_id: sessionId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (createError) throw createError;
      return newConversation;
    } catch (error) {
      console.error('Error managing conversation:', error);
      throw error;
    }
  }

  // Get chat history
  async getChatHistory(conversationId, limit = 50) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching chat history:', error);
      return [];
    }
  }

  // End session
  async endConversation(conversationId) {
    try {
      const { error } = await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', conversationId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error ending conversation:', error);
      return false;
    }
  }
}

export default new ChatbotService();
