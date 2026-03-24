# WordPress AI Chatbot Backend (Express.js + Supabase)

A keyword-based chatbot system built with Express.js and Supabase. No OpenAI API key required!

## Features

- **Keyword Matching**: Intelligent scoring algorithm matches user messages to responses
- **Custom Prompts**: Create unlimited keyword-based prompts in Supabase
- **No AI Costs**: Zero API costs - uses keyword matching instead of AI
- **Conversation History**: Automatic conversation tracking per user session
- **WordPress Ready**: Simple JavaScript widget integration
- **REST API**: Flexible Express.js backend
- **Instant Responses**: No waiting for AI - responses are instant

## What's Included

### Backend Components

1. **Express.js Server** (`server.js`)
   - REST API for chat operations
   - CORS enabled for WordPress integration
   - Health check endpoint

2. **Supabase Database**
   - `conversations`: Stores user sessions
   - `messages`: Stores chat messages
   - `chatbot_prompts`: Keyword-based response prompts
   - Comes with 5 example prompts

3. **Chatbot Service** (`services/chatbot.js`)
   - Keyword matching algorithm with scoring
   - Built-in responses (greetings, farewells, thanks)
   - Session management
   - Database integration

4. **Database Migrations**
   - Complete schema setup
   - RLS policies for security
   - Sample prompts included

### WordPress Examples

1. **simple-chat-widget.html**: Complete chatbot widget
2. **prompt-manager.html**: Admin interface (optional)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
npm start
```

Server runs on `http://localhost:3000`

### 3. Test It

```bash
# View prompts in database
node test-prompts.js

# Test API endpoints (start server first)
node test-server.js
```

### 3. Get Your Configuration

From your Supabase project dashboard:

1. Go to **Project Settings** > **API**
2. Copy your **Project URL** (e.g., `https://abcdefgh.supabase.co`)
3. Copy your **anon/public key**

### 4. Implement in WordPress

#### Option A: Simple Script Integration

Add to your WordPress theme's `footer.php` or use a Custom HTML widget:

```html
<div id="ai-chatbot-root"></div>
<script>
  const SUPABASE_URL = 'https://your-project.supabase.co';
  const SUPABASE_ANON_KEY = 'your_anon_key_here';

  // See wordpress-examples/simple-chat-widget.html for full code
</script>
```

#### Option B: WordPress Plugin

Create a simple plugin in `wp-content/plugins/ai-chatbot/ai-chatbot.php`:

```php
<?php
/**
 * Plugin Name: AI Chatbot
 * Description: Customizable AI chatbot with prompt management
 * Version: 1.0
 */

function ai_chatbot_enqueue_scripts() {
    ?>
    <div id="ai-chatbot-root"></div>
    <script>
        const SUPABASE_URL = '<?php echo esc_js(get_option('ai_chatbot_url')); ?>';
        const SUPABASE_ANON_KEY = '<?php echo esc_js(get_option('ai_chatbot_key')); ?>';

        // Add chatbot code here (from simple-chat-widget.html)
    </script>
    <?php
}
add_action('wp_footer', 'ai_chatbot_enqueue_scripts');

// Add settings page for configuration
function ai_chatbot_settings_page() {
    add_options_page(
        'AI Chatbot Settings',
        'AI Chatbot',
        'manage_options',
        'ai-chatbot',
        'ai_chatbot_settings_page_html'
    );
}
add_action('admin_menu', 'ai_chatbot_settings_page');

function ai_chatbot_settings_page_html() {
    if (isset($_POST['ai_chatbot_url'])) {
        update_option('ai_chatbot_url', sanitize_text_field($_POST['ai_chatbot_url']));
        update_option('ai_chatbot_key', sanitize_text_field($_POST['ai_chatbot_key']));
        echo '<div class="updated"><p>Settings saved!</p></div>';
    }
    ?>
    <div class="wrap">
        <h1>AI Chatbot Settings</h1>
        <form method="post">
            <table class="form-table">
                <tr>
                    <th><label for="ai_chatbot_url">Supabase URL</label></th>
                    <td><input type="text" id="ai_chatbot_url" name="ai_chatbot_url"
                        value="<?php echo esc_attr(get_option('ai_chatbot_url')); ?>"
                        class="regular-text"></td>
                </tr>
                <tr>
                    <th><label for="ai_chatbot_key">Supabase Anon Key</label></th>
                    <td><input type="text" id="ai_chatbot_key" name="ai_chatbot_key"
                        value="<?php echo esc_attr(get_option('ai_chatbot_key')); ?>"
                        class="regular-text"></td>
                </tr>
            </table>
            <?php submit_button(); ?>
        </form>
    </div>
    <?php
}
?>
```

### 5. Manage Prompts

Use the `wordpress-examples/prompt-manager.html` file to create an admin page for managing AI prompts:

1. Update the Supabase configuration in the file
2. Upload to your WordPress site
3. Access via WordPress admin area
4. Create prompts for different use cases (support, sales, etc.)
5. Set one as active

## API Documentation

Complete API documentation is available in `API_DOCUMENTATION.md`.

### Main Endpoint

**POST** `/functions/v1/chat`

```javascript
const response = await fetch('https://your-project.supabase.co/functions/v1/chat', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_SUPABASE_ANON_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    sessionId: 'unique-session-id',
    message: 'User message here'
  })
});

const data = await response.json();
console.log(data.reply); // AI response
```

## Database Schema

### conversations
- `id`: UUID (primary key)
- `session_id`: Text (unique session identifier)
- `created_at`: Timestamp
- `updated_at`: Timestamp

### messages
- `id`: UUID (primary key)
- `conversation_id`: UUID (foreign key)
- `role`: Text ('user' or 'assistant')
- `content`: Text (message content)
- `created_at`: Timestamp

### prompts
- `id`: UUID (primary key)
- `name`: Text (prompt name)
- `content`: Text (prompt instructions)
- `is_active`: Boolean (only one can be active)
- `created_at`: Timestamp
- `updated_at`: Timestamp

## Customization Examples

### Example Prompts

**Customer Support:**
```
You are a friendly customer support representative for [Company Name].
Help customers with their questions about products, services, and policies.
Be professional, empathetic, and always try to resolve issues quickly.
```

**Technical Support:**
```
You are a technical support specialist. Help users troubleshoot issues,
explain technical concepts in simple terms, and provide step-by-step
solutions. Always ask clarifying questions when needed.
```

**Sales Assistant:**
```
You are a knowledgeable sales consultant for [Company Name]. Help potential
customers understand our products, compare options, and make informed decisions.
Be helpful but not pushy. Focus on customer needs.
```

### Styling the Widget

The chatbot styling can be customized by modifying the CSS in the embed script:

```css
/* Change color scheme */
.ai-chatbot-button {
  background: #your-color;
}

/* Adjust size */
.ai-chatbot-window {
  width: 400px;
  height: 700px;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .ai-chatbot-window {
    width: 100%;
    height: 100vh;
  }
}
```

## Security Notes

1. **Never expose your Supabase service role key** - Only use the anonymous key in client code
2. **RLS Policies**: All tables have Row Level Security enabled with public access (required for WordPress)
3. **API Keys**: OpenAI API key is stored securely in Supabase Edge Function secrets
4. **Rate Limiting**: Consider implementing rate limiting for production use

## Troubleshooting

### ⚠️ Getting "Sorry, I could not process your request"?

**Quick Fix:** See `QUICK_FIX.md` for the solution (takes 10 seconds!)

This is usually a Supabase cache issue. Simply restart the server:
```bash
# Press Ctrl+C to stop
npm start
```

### Complete Troubleshooting Guides

- **`QUICK_FIX.md`** - Fast solution for common error
- **`TROUBLESHOOTING.md`** - All common issues and solutions
- **`HTML_CHATBOT_GUIDE.md`** - HTML widget debugging
- **`START_SERVER.md`** - Server setup guide

### Quick Checks

1. **Server running?** `npm start` should show "Chatbot API server running on port 3000"
2. **Database working?** Run `node test-prompts.js` to verify
3. **API working?** Try `curl http://localhost:3000/health`
4. **Widget working?** Open `wordpress-examples/improved-chat-widget.html`

### Common Issues

| Problem | Solution |
|---------|----------|
| PGRST205 error | Restart server |
| "Sorry, I could not process..." | Restart server, check console |
| CORS error | Open HTML via http:// not file:// |
| Server won't start | Check port 3000 is free |

## Cost Considerations

- **Supabase**: Free tier includes 500MB database, 2GB bandwidth
- **OpenAI**: ~$0.002 per 1K tokens (varies by usage)
- Monitor your OpenAI usage dashboard to track costs

## Support

For issues:
1. Check the API documentation
2. Review Supabase Edge Function logs
3. Check OpenAI API status
4. Verify database tables and policies

## Project Structure

```
/
├── supabase/
│   ├── migrations/           # Database migration files
│   └── functions/
│       └── chat/            # Chat API Edge Function
│           └── index.ts
├── wordpress-examples/      # WordPress integration examples
│   ├── simple-chat-widget.html
│   └── prompt-manager.html
├── API_DOCUMENTATION.md     # Complete API reference
└── README.md               # This file
```

## Next Steps

1. ✅ Set up OpenAI API key in Supabase
2. ✅ Get Supabase URL and anonymous key
3. ✅ Copy code from wordpress-examples
4. ✅ Update configuration values
5. ✅ Add to WordPress site
6. ✅ Create custom prompts
7. ✅ Test the chatbot

## License

MIT License - feel free to use and modify for your projects.
