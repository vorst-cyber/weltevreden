// 🔑 MASUKKAN API KEY DEEPSEEK KAMU DI SINI
const API_KEY = 'sk-caf0beb2d5bf4b7494252c56f4c14ab3'; // GANTI INI!

const API_URL = 'https://api.deepseek.com/v1/chat/completions';

// ===== ELEMEN DOM =====
const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');
const roleSelect = document.getElementById('roleSelect');
const customPromptRow = document.getElementById('customPromptRow');
const customPrompt = document.getElementById('customPrompt');
const applyBtn = document.getElementById('applyPromptBtn');

// ===== STATE =====
let currentSystemPrompt = 'Kamu adalah asisten AI yang ramah, membantu, dan berbicara dalam bahasa Indonesia.';

// ===== FUNGSI UTAMA =====

// Tambah pesan ke chat
function addMessage(text, sender, isError = false) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    if (isError) div.classList.add('error');
    div.textContent = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Loading state
function showLoading() {
    const div = document.createElement('div');
    div.className = 'message bot';
    div.id = 'loading';
    div.textContent = '⏳ Sedang berpikir...';
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeLoading() {
    const loading = document.getElementById('loading');
    if (loading) loading.remove();
}

// ===== UPDATE SYSTEM PROMPT =====
function updateSystemPrompt() {
    const selected = roleSelect.value;
    
    if (selected === 'Custom (isi di bawah)') {
        customPromptRow.style.display = 'flex';
        const customText = customPrompt.value.trim();
        if (customText) {
            currentSystemPrompt = customText;
        } else {
            currentSystemPrompt = 'Kamu adalah asisten AI yang ramah dan membantu.';
        }
    } else {
        customPromptRow.style.display = 'none';
        currentSystemPrompt = selected;
    }
    
    // Kasih notifikasi ke user (tapi ga usah pake alert biar ga ganggu)
    addMessage(`🔄 System prompt diupdate: "${currentSystemPrompt.substring(0, 50)}..."`, 'bot');
}

// ===== CHAT KE DEEPSEEK =====
async function chatWithDeepSeek(userMessage) {
    // Tampilkan pesan user
    addMessage(userMessage, 'user');
    
    // Kosongkan input
    userInput.value = '';
    userInput.focus();

    // Tampilkan loading
    showLoading();

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [
                    {
                        role: 'system',
                        content: currentSystemPrompt
                    },
                    {
                        role: 'user',
                        content: userMessage
                    }
                ],
                temperature: 0.7,
                max_tokens: 1000,
                stream: false
            })
        });

        removeLoading();

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        const botReply = data.choices[0].message.content;
        addMessage(botReply, 'bot');

    } catch (error) {
        removeLoading();
        console.error('Error:', error);
        addMessage(`❌ Error: ${error.message}`, 'bot', true);
    }
}

// ===== EVENT LISTENERS =====

// Kirim pesan
sendBtn.addEventListener('click', () => {
    const text = userInput.value.trim();
    if (text) chatWithDeepSeek(text);
});

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const text = userInput.value.trim();
        if (text) chatWithDeepSeek(text);
    }
});

// Hapus chat
clearBtn.addEventListener('click', () => {
    chatBox.innerHTML = '';
    addMessage('🧹 Chat dibersihkan! Mulai baru dengan prompt:', 'bot');
    addMessage(`📌 "${currentSystemPrompt}"`, 'bot');
});

// Toggle custom prompt
roleSelect.addEventListener('change', () => {
    if (roleSelect.value === 'Custom (isi di bawah)') {
        customPromptRow.style.display = 'flex';
        customPrompt.focus();
    } else {
        customPromptRow.style.display = 'none';
    }
});

// Terapkan prompt
applyBtn.addEventListener('click', () => {
    updateSystemPrompt();
    // Tambahkan indikator di chat
    addMessage(`✅ System prompt berhasil diubah!`, 'bot');
});

// Fokus otomatis
window.addEventListener('load', () => {
    userInput.focus();
});