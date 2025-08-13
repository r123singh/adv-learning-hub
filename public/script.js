// DOM Elements
const welcomeScreen = document.getElementById('welcomeScreen');
const chatInterface = document.getElementById('chatInterface');
const startChatBtn = document.getElementById('startChatBtn');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const loadingOverlay = document.getElementById('loadingOverlay');
const themeBtn = document.getElementById('themeBtn');
const newChatBtn = document.getElementById('newChatBtn');
const currentAgentAvatar = document.getElementById('currentAgentAvatar');
const currentAgentName = document.getElementById('currentAgentName');
const currentAgentStatus = document.getElementById('currentAgentStatus');
const quickBtns = document.querySelectorAll('.quick-btn');

// State
let isDarkTheme = false;
let currentAgent = {
    name: 'Discovery Guide',
    avatar: '🔍',
    color: '#FF6B6B'
};

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    addTypingSound();
});

// Event Listeners
function initializeEventListeners() {
    startChatBtn.addEventListener('click', startChat);
    sendBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
    themeBtn.addEventListener('click', toggleTheme);
    newChatBtn.addEventListener('click', startNewChat);
    
    // Quick question buttons
    quickBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const question = btn.getAttribute('data-question');
            messageInput.value = question;
            sendMessage();
        });
    });
}

// Start Chat Function
function startChat() {
    welcomeScreen.style.display = 'none';
    chatInterface.style.display = 'block';
    messageInput.focus();
    
    // Add entrance animation
    chatInterface.style.animation = 'slideInUp 0.8s ease-out';
    
    // Update agent info
    updateAgentInfo(currentAgent);
}

// Send Message Function
async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    // Add user message to chat
    addMessage(message, 'user');
    messageInput.value = '';
    
    // Show loading
    showLoading();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message })
        });
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        // Update agent info
        currentAgent = data.agent;
        updateAgentInfo(currentAgent);
        
        // Add bot response
        addMessage(data.response, 'bot', data.agent.avatar);
        
        // Add celebration animation
        addCelebration();
        
    } catch (error) {
        console.error('Error:', error);
        addMessage('Oops! Something went wrong. Let\'s try again! 🌟', 'bot', '🎯');
    } finally {
        hideLoading();
    }
}

// Add Message to Chat
function addMessage(content, sender, avatar = null) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.textContent = avatar || (sender === 'user' ? '👤' : '🎯');
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const paragraph = document.createElement('p');
    paragraph.textContent = content;
    
    contentDiv.appendChild(paragraph);
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    
    messagesContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Add typing sound for bot messages
    if (sender === 'bot') {
        playTypingSound();
    }
}

// Update Agent Info
function updateAgentInfo(agent) {
    currentAgentAvatar.textContent = agent.avatar;
    currentAgentName.textContent = agent.name;
    currentAgentStatus.textContent = 'Ready to explore!';
    
    // Add transition animation
    currentAgentAvatar.style.animation = 'pulse 0.5s ease-out';
    setTimeout(() => {
        currentAgentAvatar.style.animation = 'pulse 2s infinite';
    }, 500);
}

// Show/Hide Loading
function showLoading() {
    loadingOverlay.style.display = 'flex';
    currentAgentStatus.textContent = 'Thinking...';
}

function hideLoading() {
    loadingOverlay.style.display = 'none';
    currentAgentStatus.textContent = 'Ready to explore!';
}

// Toggle Theme
function toggleTheme() {
    isDarkTheme = !isDarkTheme;
    const appContainer = document.querySelector('.app-container');
    
    if (isDarkTheme) {
        appContainer.classList.add('dark-theme');
        themeBtn.textContent = '☀️';
    } else {
        appContainer.classList.remove('dark-theme');
        themeBtn.textContent = '🌙';
    }
}

// Start New Chat
function startNewChat() {
    // Clear messages except the first welcome message
    const messages = messagesContainer.querySelectorAll('.message');
    for (let i = 1; i < messages.length; i++) {
        messages[i].remove();
    }
    
    // Reset agent info
    currentAgent = {
        name: 'Discovery Guide',
        avatar: '🔍',
        color: '#FF6B6B'
    };
    updateAgentInfo(currentAgent);
    
    // Focus on input
    messageInput.focus();
    
    // Add reset animation
    messagesContainer.style.animation = 'slideInUp 0.5s ease-out';
    setTimeout(() => {
        messagesContainer.style.animation = '';
    }, 500);
}

// Add Celebration Animation
function addCelebration() {
    const celebration = document.createElement('div');
    celebration.className = 'celebration';
    celebration.innerHTML = `
        <div class="confetti">🎉</div>
        <div class="confetti">✨</div>
        <div class="confetti">🌟</div>
        <div class="confetti">🎊</div>
    `;
    
    celebration.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 1000;
        pointer-events: none;
    `;
    
    document.body.appendChild(celebration);
    
    // Remove after animation
    setTimeout(() => {
        celebration.remove();
    }, 2000);
}

// Add CSS for celebration
const celebrationCSS = `
    .celebration {
        animation: celebrate 2s ease-out forwards;
    }
    
    .confetti {
        position: absolute;
        font-size: 2rem;
        animation: confettiFall 2s ease-out forwards;
    }
    
    .confetti:nth-child(1) { left: -50px; animation-delay: 0s; }
    .confetti:nth-child(2) { left: -25px; animation-delay: 0.2s; }
    .confetti:nth-child(3) { left: 0px; animation-delay: 0.4s; }
    .confetti:nth-child(4) { left: 25px; animation-delay: 0.6s; }
    
    @keyframes celebrate {
        0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
        50% { transform: translate(-50%, -50%) scale(1.2); opacity: 1; }
        100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
    }
    
    @keyframes confettiFall {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100px) rotate(360deg); opacity: 0; }
    }
`;

// Inject celebration CSS
const style = document.createElement('style');
style.textContent = celebrationCSS;
document.head.appendChild(style);

// Sound Effects
function addTypingSound() {
    // Create audio context for typing sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    window.playTypingSound = function() {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    };
}

// Add particle interaction
document.addEventListener('mousemove', (e) => {
    const particles = document.querySelectorAll('.particle');
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    
    particles.forEach((particle, index) => {
        const rect = particle.getBoundingClientRect();
        const particleX = rect.left + rect.width / 2;
        const particleY = rect.top + rect.height / 2;
        
        const distance = Math.sqrt(
            Math.pow(mouseX - particleX, 2) + Math.pow(mouseY - particleY, 2)
        );
        
        if (distance < 100) {
            particle.style.transform = `scale(1.5) rotate(${index * 45}deg)`;
            particle.style.opacity = '1';
        } else {
            particle.style.transform = 'scale(1) rotate(0deg)';
            particle.style.opacity = '0.6';
        }
    });
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to send message
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        sendMessage();
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        messageInput.value = '';
        messageInput.blur();
    }
});

// Add auto-scroll to bottom when new messages arrive
const observer = new MutationObserver(() => {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
});

observer.observe(messagesContainer, {
    childList: true,
    subtree: true
});

// Add welcome message animation
setTimeout(() => {
    const welcomeMessage = messagesContainer.querySelector('.message');
    if (welcomeMessage) {
        welcomeMessage.style.animation = 'slideInLeft 0.8s ease-out';
    }
}, 500); 