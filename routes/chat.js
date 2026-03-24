import express from 'express';
import chatbotService from '../services/chatbot.js';

const router = express.Router();

// Send message and get response
router.post('/message', async (req, res) => {
  try {
    const { message, userId, sessionId } = req.body;

    if (!message || !userId) {
      return res.status(400).json({ error: 'Message and userId are required' });
    }

    // Create session ID if not provided
    const actualSessionId = sessionId || `session_${userId}_${Date.now()}`;

    // Get or create conversation
    const conversation = await chatbotService.getOrCreateConversation(actualSessionId);

    // Save user message
    await chatbotService.saveMessage(conversation.id, message, false);

    // Generate bot response
    const botResponse = await chatbotService.generateResponse(message, conversation.id);

    // Save bot response
    await chatbotService.saveMessage(conversation.id, botResponse, true);

    res.json({
      response: botResponse,
      sessionId: actualSessionId
    });
  } catch (error) {
    console.error('Error in /message:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

// Get chat history
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const limit = parseInt(req.query.limit) || 50;

    // Get conversation by session_id
    const conversation = await chatbotService.getOrCreateConversation(sessionId);
    const history = await chatbotService.getChatHistory(conversation.id, limit);
    res.json({ history });
  } catch (error) {
    console.error('Error in /history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Start new session
router.post('/session/start', async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const sessionId = `session_${userId}_${Date.now()}`;
    const conversation = await chatbotService.getOrCreateConversation(sessionId);
    res.json({ sessionId: sessionId });
  } catch (error) {
    console.error('Error in /session/start:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// End session
router.post('/session/end', async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const conversation = await chatbotService.getOrCreateConversation(sessionId);
    await chatbotService.endConversation(conversation.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error in /session/end:', error);
    res.status(500).json({ error: 'Failed to end session' });
  }
});

export default router;
