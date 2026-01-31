document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const themeToggle = document.getElementById('theme-toggle');
  const conversationHistory = [];

  // --- Default Profile Pictures (embedded SVG) ---
  const userPic = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2ZmZmZmZiI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgM2MxLjY2IDAgMyAxLjM0IDMgMy4zcy0xLjM0IDMtMyAzLTMtMS4zNC0zLTMgMS4zNC0zIDMtM3ptMCAxNC4yYy0yLjUgMC00LjcxLTEuMjgtNi4yMi0zLjIyLjg4LTEuNDcgMy4wMy0yLjQ4IDUuMjItMi40OCAxLjIgMCAyLjg5LjMyIDQuMjIuOTQuNDguMjguNzguNzMuNzggMS4yNiAwIDEuMjYtMi4xMSAyLjQ4LTQuMDEgMi40OHoiLz48L3N2Zz4=`;
  const botPic = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2ZmZmZmZiI+PHBhdGggZD0iTTIwIDJoLTRjMS4xIDAgMiAuOSAyIDJ2MTRjMCAxLjEtLjkgMi0yIDJINWMtMS4xIDAtMi0uOS0yLTJWNGMwLTEuMS45LTIgMi0yaDRWNGg4VjJ6TTcgMTJjLS41NSAwLTEtLjQ1LTMtMXMtLjQ1LTItMS0xIDEgLjQ1IDEgMXMuNDUgMSAxIDF6bTEwIDBjLS41NSAwLTEtLjQ1LTEtMXMtLjQ1LTEtMS0xIDEgLjQ1IDEgMXMuNDUgMSAxIDF6bS00LTYuNSMyLjUgMCAyLjUgMS41IDAgMS41UzEwLjUgNyAxMyA1LjV6Ii8+PC9zdmc+`;


  // --- Theme Handling ---
  const applyTheme = (theme) => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
      themeToggle.checked = true;
    } else {
      document.body.classList.remove('dark-mode');
      themeToggle.checked = false;
    }
  };

  themeToggle.addEventListener('change', () => {
    const newTheme = themeToggle.checked ? 'dark' : 'light';
    localStorage.setItem('chatTheme', newTheme);
    applyTheme(newTheme);
  });

  const savedTheme = localStorage.getItem('chatTheme') || 'light';
  applyTheme(savedTheme);
  // --- End of Theme Handling ---

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = userInput.value.trim();
    if (!userMessage) return;

    appendMessageToChatBox('user', userMessage);
    conversationHistory.push({ role: 'user', text: userMessage });
    userInput.value = '';

    const thinkingMessageWrapper = appendMessageToChatBox('bot', 'Thinking...');
    const thinkingMessageElement = thinkingMessageWrapper.querySelector('.message');
    thinkingMessageElement.classList.add('thinking');

    try {
      const response = await fetch('/generate/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversation: conversationHistory }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from server.');
      }

      const data = await response.json();
      let botReply = 'Sorry, no response received.';

      if (data && data.response) {
        botReply = data.response;
      }
      
      thinkingMessageElement.innerHTML = simpleMarkdownToHtml(botReply);
      conversationHistory.push({ role: 'model', text: botReply });

    } catch (error) {
      console.error('Error:', error);
      thinkingMessageElement.textContent = 'Failed to get response from server.';
    } finally {
      thinkingMessageElement.classList.remove('thinking');
      scrollToBottom();
    }
  });

  function appendMessageToChatBox(role, content) {
    const wrapper = document.createElement('div');
    wrapper.className = `message-wrapper ${role}-message-wrapper`;

    const profilePic = document.createElement('img');
    profilePic.className = 'profile-pic';
    profilePic.src = role === 'user' ? userPic : botPic;
    
    const messageElement = document.createElement('div');
    messageElement.className = `message`; // Role class is on the wrapper now

    if (role === 'bot') {
      messageElement.innerHTML = simpleMarkdownToHtml(content);
    } else {
      messageElement.textContent = content;
    }
    
    wrapper.appendChild(profilePic);
    wrapper.appendChild(messageElement);
    chatBox.appendChild(wrapper);
    scrollToBottom();
    return wrapper; // Return the wrapper
  }

  function simpleMarkdownToHtml(text) {
    let html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
    return html;
  }

  function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});