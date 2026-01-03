(function () {
    // 1. Inject Styles
    const style = document.createElement('style');
    style.innerHTML = `
        .agri-chat-widget {
            font-family: 'Inter', sans-serif;
            z-index: 9999;
            position: fixed;
            bottom: 2rem;
            right: 2rem;
        }

        .agri-chat-fab {
            width: 60px;
            height: 60px;
            background: #16a34a; /* Primary Green */
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            border: none;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            cursor: pointer;
            transition: transform 0.2s, background 0.2s;
        }

        .agri-chat-fab:hover {
            transform: scale(1.05);
            background: #14532d;
        }

        .agri-chat-window {
            position: absolute;
            bottom: 80px;
            right: 0;
            width: 350px;
            height: 500px;
            background: white;
            border-radius: 1rem;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            border: 1px solid #e2e8f0;
            opacity: 0;
            transform: translateY(20px);
            pointer-events: none;
            transition: all 0.3s ease;
        }

        .agri-chat-window.open {
            opacity: 1;
            transform: translateY(0);
            pointer-events: all;
        }

        .chat-header {
            padding: 1rem;
            background: #16a34a;
            color: white;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        
        .chat-close-btn {
            background: transparent;
            border: none;
            color: white;
            cursor: pointer;
            opacity: 0.8;
        }
        .chat-close-btn:hover { opacity: 1; }

        .chat-messages {
            flex: 1;
            padding: 1rem;
            overflow-y: auto;
            background: #f8fafc;
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }

        .message-row {
            display: flex;
            gap: 0.5rem;
            margin-bottom: 0.5rem;
            align-items: flex-end;
        }
        
        .message-row.user { flex-direction: row-reverse; }

        .message {
            max-width: 80%;
            padding: 0.75rem 1rem;
            border-radius: 1rem;
            font-size: 0.9rem;
            line-height: 1.4;
        }

        .message.ai {
            background: white;
            border: 1px solid #e2e8f0;
            border-bottom-left-radius: 0.25rem;
        }

        .message.user {
            background: #16a34a;
            color: white;
            border-bottom-right-radius: 0.25rem;
        }

        .chat-input-area {
            padding: 1rem;
            background: white;
            border-top: 1px solid #e2e8f0;
            display: flex;
            gap: 0.5rem;
        }

        .chat-input {
            flex: 1;
            padding: 0.75rem;
            border: 1px solid #cbd5e1;
            border-radius: 1.5rem;
            font-size: 0.9rem;
            font-family: inherit;
        }

        .chat-btn-send, .chat-btn-mic {
            background: #16a34a;
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }

        .chat-btn-mic {
            background: #f1f5f9;
            color: #334155;
            margin-right: 0.5rem;
        }
        
        .chat-btn-mic:hover { background: #e2e8f0; }

        .chat-btn-mic.listening {
            background: #ef4444;
            color: white;
            animation: pulse-red 1.5s infinite;
        }

        @keyframes pulse-red {
            0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
            100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
    `;
    document.head.appendChild(style);

    // 2. Inject HTML
    const widget = document.createElement('div');
    widget.className = 'agri-chat-widget';
    widget.innerHTML = `
        <div class="agri-chat-window" id="chatWindow">
            <div class="chat-header">
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    <i data-lucide="sprout"></i>
                    <span style="font-weight:600;">FIN-BOOT-AI</span>
                </div>
                <button class="chat-close-btn" id="closeChatBtn"><i data-lucide="x"></i></button>
            </div>
            <div class="chat-messages" id="chatMessages"></div>
            <div class="chat-input-area">
                <button class="chat-btn-mic" id="chatMicBtn"><i data-lucide="mic"></i></button>
                <input type="text" class="chat-input" id="chatInput" placeholder="Ask for farming advice...">
                <button class="chat-btn-send" id="chatSendBtn"><i data-lucide="send"></i></button>
            </div>
        </div>
        <button class="agri-chat-fab" id="chatFab">
            <i data-lucide="message-square"></i>
        </button>
    `;
    document.body.appendChild(widget);

    // 3. Logic setup
    const fab = document.getElementById('chatFab');
    const windowEl = document.getElementById('chatWindow');
    const closeBtn = document.getElementById('closeChatBtn');
    const messagesEl = document.getElementById('chatMessages');
    const inputEl = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const micBtn = document.getElementById('chatMicBtn');

    // Speech Synth
    const synth = window.speechSynthesis;
    let recognition;
    let detectedLang = 'en-US';

    // Toggle Window logic
    fab.onclick = () => windowEl.classList.toggle('open');
    closeBtn.onclick = () => windowEl.classList.remove('open');
    const scrollToBottom = () => { messagesEl.scrollTop = messagesEl.scrollHeight; };

    // ---------------------------------------------------------
    // FIN-BOOT-AI Logic (Farmer-First, Unbiased)
    // ---------------------------------------------------------
    const templates = {
        'en-US': {
            growing: [
                "**{crop} Plan**: 1. Test soil. 2. sow seeds 1-2 inches deep. 3. Water when topsoil is dry.",
                "For better **{crop}** income: Use organic mulch to save water. Harvest at peak maturity.",
                "Sustainable tip: Rotate **{crop}** with legumes to improve soil health naturally."
            ],
            pest: [
                "**{crop}** Alert: Check for insects under leaves. Use Neem oil (organic) first.",
                "Disease control for **{crop}**: Ensure air flow between plants. Remove infected leaves immediately.",
                "Low-cost tip: Yellow sticky traps can reduce flying pests in **{crop}** fields."
            ],
            price: [
                "Market Insight: **{crop}** prices fluctuate based on supply. Check multiple local mandis before selling.",
                "Maximize profit: Clean and grade your **{crop}** before taking it to the market.",
                "Current trend: **{crop}** has steady demand. Avoid panic selling."
            ],
            weather: [
                "Weather Advisory: If rain is forecast, delay irrigation for **{crop}**.",
                "Heatwave alert? Mulch your **{crop}** roots to retain moisture.",
                "Plan ahead: Check the 3-day forecast before applying fertilizer to **{crop}**."
            ],
            soil: [
                "Soil Health: **{crop}** yields best in soil rich in organic matter. Add farmyard manure.",
                "Test don't guess: A simple soil test can save money on fertilizers for **{crop}**.",
                "For **{crop}**, maintain a neutral pH (6.5-7.5) for nutrient absorption."
            ],
            schemes: [
                "Financial Support: Look for government subsidies on seeds/drip irrigation for **{crop}**.",
                "KCC Loan: You can apply for low-interest credit for **{crop}** cultivation.",
                "Insurance: PM Fasal Bima Yojana covers yield losses for **{crop}**."
            ],
            machinery: [
                "Efficiency: Renting a thresher for **{crop}** can save labor costs.",
                "Tool tip: Use a manual weeder for **{crop}** to keep soil loose and aerated.",
                "Modern farming: Drip irrigation saves 50% water for **{crop}** vs flood irrigation."
            ],
            task: [
                "Understood. I am analyzing data regarding **{crop}** to help you plan better.",
                "Noted. I'll prioritize **{crop}** insights for your farm management."
            ],
            default: "I am **FIN-BOOT-AI**. I can help with crop planning, pest control, or market prices for **{crop}**."
        },
        'te-IN': {
            growing: [
                "**{crop}** సాగు: 1. మట్టి పరీక్ష చేయండి. 2. విత్తనాలు 2 అంగుళాల లోతులో నాటండి.",
                "ఆదాయం పెంచుకోండి: **{crop}** పంటకు సేంద్రీయ ఎరువులు వాడితే ఖర్చు తగ్గుతుంది.",
                "చిట్కా: **{crop}** తర్వాత పప్పు ధాన్యాలు వేస్తే భూసారం పెరుగుతుంది."
            ],
            pest: [
                "**{crop}** సలహా: ఆకుల కింద పురుగుల కోసం చూడండి. వేప నూనె వాడండి.",
                "**{crop}** తెగులు రాకుండా మొక్కల మధ్య గాలి తగిలేలా ఉంచండి.",
                "తక్కువ ఖర్చు: **{crop}** తోటలో పసుపు రంగు అట్టలు పెడితే పురుగులు తగ్గుతాయి."
            ],
            price: [
                "మార్కెట్ సలహా: **{crop}** అమ్మే ముందు 2-3 మార్కెట్లలో ధరలు అడగండి.",
                "లాభం కోసం: **{crop}** నాణ్యతను బట్టి వేరు చేసి అమ్మండి.",
                "ప్రస్తుతం **{crop}** కి డిమాండ్ బాగానే ఉంది."
            ],
            weather: ["వర్షం పడే అవకాశం ఉంటే **{crop}** కు నీరు పెట్టకండి.", "ఎండ ఎక్కువగా ఉంటే **{crop}** మొదళ్ళలో ఆకులు కప్పండి (Mulching)."],
            soil: ["**{crop}** బలం కోసం పశువుల ఎరువు వాడండి.", "మట్టి పరీక్ష ద్వారా **{crop}** కు ఎంత ఎరువు కావాలో తెలుసుకోండి."],
            schemes: ["**{crop}** సాగుకు ప్రభుత్వ రాయితీలు అందుబాటులో ఉన్నాయి.", "**{crop}** కోసం పంట రుణం (KCC) తీసుకోవచ్చు."],
            machinery: ["**{crop}** కోతకు యంత్రాలు వాడితే కూలీల ఖర్చు తగ్గుతుంది.", "బిందు సేద్యం (Drip) ద్వారా **{crop}** కు తక్కువ నీటితో ఎక్కువ దిగుబడి వస్తుంది."],
            task: ["సరే. **{crop}** గురించి అవసరమైన సమాచారం సేకరిస్తున్నాను."],
            default: "నేను **FIN-BOOT-AI** ని. **{crop}** గురించి సలహాలు ఇవ్వగలను."
        },
        'hi-IN': {
            growing: [
                "**{crop}** योजना: 1. मिट्टी की जाँच करें। 2. सही दूरी पर बीज बोयें।",
                "अधिक कमाई: **{crop}** में जैविक खाद का प्रयोग करें।",
                "टिप: **{crop}** के साथ दलहन फसलें उगाएं ताकि मिट्टी उपजाऊ बने।"
            ],
            pest: [
                "**{crop}** सुरक्षा: नीम के तेल का छिड़काव करें। यह सस्ता और असरदार है।",
                "**{crop}** में बीमारी दिखने पर खराब पत्ते तुरंत हटा दें।",
                "कीट नियंत्रण: **{crop}** के खेत में पीले चिपचिपे जाल (Traps) लगाएं।"
            ],
            price: [
                "बाज़ार सुझाव: **{crop}** बेचने से पहले मंडी के भाव पता करें।",
                "मुनाफा: **{crop}** को ग्रेडिंग करके बेचें, अच्छे दाम मिलेंगे।",
                "बाजार का हाल: **{crop}** की मांग सामान्य है।"
            ],
            weather: ["अगर बारिश होने वाली है, तो **{crop}** में सिंचाई रोक दें।", "गर्मी ज्यादा हो तो **{crop}** की जड़ों में नमी बनाए रखें।"],
            soil: ["**{crop}** के लिए गोबर की खाद सबसे अच्छी है।", "मिट्टी परीक्षण से **{crop}** की खाद लागत कम करें।"],
            schemes: ["**{crop}** के लिए बीज/खाद पर सब्सिडी की जाँच करें।", "आप **{crop}** के लिए किसान क्रेडिट कार्ड (KCC) से लोन ले सकते हैं।"],
            machinery: ["**{crop}** में ड्रिप सिंचाई से 50% पानी बचाएं।", "मशीनों का उपयोग कर **{crop}** की खेती आसान बनाएं।"],
            task: ["समझ गया। मैं **{crop}** के लिए डेटा का विश्लेषण कर रहा हूँ।"],
            default: "मैं **FIN-BOOT-AI** हूँ। मैं **{crop}** की खेती में आपकी मदद कर सकता हूँ।"
        }
    };

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    // Helper to detect language script
    function detectLanguage(text) {
        if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
        if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';
        return 'en-US';
    }

    function identifySubject(text) {
        const clean = text.replace(/[^\w\s\u0900-\u097F\u0C00-\u0C7F]/g, '');
        const parts = clean.split(' ');
        // If the user says "Delete database", we want to capture "database" or the whole thing.
        // For simplicity, we just grab the longest word or the whole input if short.
        if (parts.length < 5) return text;
        return parts.reduce((a, b) => a.length > b.length ? a : b, "Farm Query");
    }

    // ---------------------------------------------------------
    // "Action First" AI Logic
    // ---------------------------------------------------------

    function performRealAction(command) {
        const lower = command.toLowerCase();

        // 1. Navigation
        if (lower.includes('home') || lower.includes('index')) {
            setTimeout(() => window.location.href = 'index.html', 1000);
            return "Navigating to Dashboard...";
        }
        if (lower.includes('login') || lower.includes('signin') || lower.includes('register')) {
            setTimeout(() => window.location.href = 'login.html', 1000);
            return "Opening Login...";
        }
        if (lower.includes('market') || lower.includes('shop') || lower.includes('buy')) {
            setTimeout(() => window.location.href = 'marketplace.html', 1000);
            return "Visiting Marketplace...";
        }

        // 2. Browser/UI Control
        if (lower.includes('reload') || lower.includes('refresh')) {
            setTimeout(() => location.reload(), 1000);
            return "Refreshing...";
        }
        if (lower.includes('clear') && (lower.includes('chat') || lower.includes('history'))) {
            setTimeout(() => messagesEl.innerHTML = '', 500);
            return "Chat cleared.";
        }
        if (lower.includes('dark') || lower.includes('black')) {
            document.body.style.backgroundColor = '#1a1a1a';
            document.body.style.color = 'white';
            return "Dark Mode On.";
        }
        if (lower.includes('light') || lower.includes('white')) {
            document.body.style.backgroundColor = 'white';
            document.body.style.color = 'black';
            return "Light Mode On.";
        }

        return null; // No real action found
    }

    // Session Context Memory
    let sessionContext = {
        lastCrop: null,
        lastTopic: null,
        turnCount: 0
    };

    // Conversational Responses (ChatGPT-like)
    const conversational = {
        greetings: [
            "Hello! 👋 I'm **FIN-BOOT-AI**, your farming assistant. How can I help you today?",
            "Namaste! I'm here to help with crop planning, prices, or any farming questions. What's on your mind?",
            "Hi there! Ready to help you farm smarter. Ask me anything about crops, markets, or loans."
        ],
        followUp: [
            "Is there anything else about **{crop}** you'd like to know?",
            "I can also help with prices, pest control, or loan options for **{crop}**. Just ask!",
            "Need more details? I'm here to help with **{crop}** farming."
        ],
        clarify: [
            "I'd love to help! Could you tell me which crop you're asking about?",
            "Sure! Just mention the crop name and I'll give you specific advice.",
            "I can assist with that. Which crop or topic should I focus on?"
        ],
        thanks: [
            "You're welcome! 🌾 Happy to help anytime.",
            "Glad I could assist! Feel free to ask more questions.",
            "Anytime! Wishing you a great harvest. 🌻"
        ]
    };

    function getUniversalResponse(input) {
        const lower = input.toLowerCase();
        sessionContext.turnCount++;

        // 1. Handle Greetings
        if (sessionContext.turnCount === 1 || ['hi', 'hello', 'hey', 'namaste', 'hola'].some(g => lower === g || lower.startsWith(g + ' '))) {
            return pick(conversational.greetings);
        }

        // 2. Handle Thanks
        if (['thank', 'thanks', 'dhanyavaad', 'धन्यवाद', 'ధన్యవాదాలు'].some(t => lower.includes(t))) {
            return pick(conversational.thanks);
        }

        // 3. Check for Real Actions (Navigation, etc.)
        const actionResult = performRealAction(input);
        if (actionResult) return actionResult;

        // 4. Try to Answer Question
        const helpResp = getHelpfulResponse(input);
        if (helpResp) return helpResp;

        // 5. If no topic detected, ask for clarification conversationally
        return pick(conversational.clarify);
    }

    function getHelpfulResponse(input) {
        detectedLang = detectLanguage(input);
        const kb = templates[detectedLang] || templates['en-US'];
        const lower = input.toLowerCase();

        let context = null;
        let subject = identifySubject(input);

        // If subject is too short or generic, use last remembered crop
        if (subject.length < 3 || subject.toLowerCase() === 'query') {
            subject = sessionContext.lastCrop || 'your crop';
        } else {
            sessionContext.lastCrop = subject; // Remember for context
        }

        // Detect Intent (Conversational Keywords)
        const intents = {
            price: ['price', 'rate', 'cost', 'sell', 'market', 'mandi', 'ధర', 'भाव', 'अम्मक'],
            growing: ['grow', 'plant', 'sow', 'cultivate', 'farming', 'harvest', 'సాగు', 'उगा', 'खेती'],
            pest: ['pest', 'bug', 'insect', 'disease', 'yellow', 'spots', 'wilt', 'తెగులు', 'कीट', 'रोग'],
            weather: ['rain', 'weather', 'sun', 'forecast', 'monsoon', 'వాతావరణం', 'मौसम', 'बारिश'],
            soil: ['soil', 'fertilizer', 'compost', 'manure', 'nutrient', 'మట్టి', 'मिट्टी', 'खाद'],
            schemes: ['loan', 'subsidy', 'scheme', 'credit', 'insurance', 'kcc', 'రుణం', 'योजना', 'लोन'],
            machinery: ['machine', 'tractor', 'tool', 'equipment', 'drip', 'pump', 'యంత్రం', 'मशीन']
        };

        for (const [key, words] of Object.entries(intents)) {
            if (words.some(w => lower.includes(w))) {
                context = key;
                sessionContext.lastTopic = key;
                break;
            }
        }

        // If context found, respond with template
        if (context && kb[context]) {
            let response = pick(kb[context]).replace(/{crop}/g, subject);
            // Add conversational follow-up sometimes
            if (Math.random() > 0.6) {
                response += '\n\n' + pick(conversational.followUp).replace(/{crop}/g, subject);
            }
            return response;
        }

        // Handle general questions with '?'
        if (lower.includes('?') || lower.includes('how') || lower.includes('what') || lower.includes('why')) {
            return kb['default'].replace(/{crop}/g, subject);
        }

        return null;
    }


    // ---------------------------------------------------------
    // Voice & Chat Features
    // ---------------------------------------------------------

    function speak(text) {
        if (synth.speaking) return;
        if (text !== '') {
            const speechText = text.replace(/\*/g, '').replace(/🔼/g, '').replace(/💰/g, '');
            const utterThis = new SpeechSynthesisUtterance(speechText);
            utterThis.lang = detectedLang; // Use the detected language for speech
            synth.speak(utterThis);
        }
    }

    // Speech Recognition
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US'; // Default start, but user can speak any supported lang commonly

        recognition.onstart = function () {
            micBtn.classList.add('listening');
            inputEl.placeholder = "Listening...";
        };
        recognition.onend = function () {
            micBtn.classList.remove('listening');
            inputEl.placeholder = "Ask anything...";
        };
        recognition.onresult = function (event) {
            const transcript = event.results[0][0].transcript;
            inputEl.value = transcript;
            handleSend();
        };

        micBtn.onclick = () => {
            // Cycle languages or just default? 
            // For simplicity, we restart recognition. 
            // In a real app we might need a lang picker, but current browsers often auto-detect or allow mixed.
            // We'll stick to en-IN/US for now or detectedLang if set previously.
            recognition.lang = detectedLang;
            recognition.start();
        };
    } else {
        micBtn.style.display = 'none';
    }

    function addMessage(text, sender) {
        const div = document.createElement('div');
        div.className = `message-row ${sender}`;
        const formatted = text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
        div.innerHTML = `<div class="message ${sender}">${formatted}</div>`;
        messagesEl.appendChild(div);
        scrollToBottom();
    }

    function handleSend() {
        const text = inputEl.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        inputEl.value = '';

        const thinkingTime = Math.random() * 500 + 800;
        setTimeout(() => {
            const resp = getUniversalResponse(text);
            addMessage(resp, 'ai');
            speak(resp);
        }, thinkingTime);
    }

    sendBtn.onclick = handleSend;
    inputEl.onkeypress = (e) => { if (e.key === 'Enter') handleSend(); };

    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
        addMessage("Hello! I am your polyglot AI. I speak English, Hindi, and Telugu.", 'ai');
    }, 500);

})();
