const API_URL = 'http://localhost:3000/api/chat';
const TEST_USER_ID = 'test_user_123';

async function testChatbot() {
  console.log('Testing chatbot API...\n');

  try {
    // Test 1: Send a greeting
    console.log('Test 1: Sending greeting...');
    const response1 = await fetch(`${API_URL}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: TEST_USER_ID,
        message: 'Hello'
      })
    });
    const data1 = await response1.json();
    console.log('Response:', data1.response);
    console.log('Session ID:', data1.sessionId);
    const sessionId = data1.sessionId;

    console.log('\n---\n');

    // Test 2: Ask a question
    console.log('Test 2: Asking a question...');
    const response2 = await fetch(`${API_URL}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: TEST_USER_ID,
        sessionId: sessionId,
        message: 'What can you help me with?'
      })
    });
    const data2 = await response2.json();
    console.log('Response:', data2.response);

    console.log('\n---\n');

    // Test 3: Say goodbye
    console.log('Test 3: Saying goodbye...');
    const response3 = await fetch(`${API_URL}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: TEST_USER_ID,
        sessionId: sessionId,
        message: 'Goodbye'
      })
    });
    const data3 = await response3.json();
    console.log('Response:', data3.response);

    console.log('\n---\n');

    // Test 4: Get chat history
    console.log('Test 4: Getting chat history...');
    const response4 = await fetch(`${API_URL}/history/${sessionId}`);
    const data4 = await response4.json();
    console.log('Chat history count:', data4.history.length, 'messages');

    console.log('\n✅ All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testChatbot();
