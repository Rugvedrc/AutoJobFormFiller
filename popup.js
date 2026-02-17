// ===== AutoApply Popup – Multi-Provider Controller =====

// ===== Provider Config (mirrors background.js) =====
const AI_PROVIDERS = {
    gemini: { name: 'Google Gemini', color: '#4285F4', keyLink: 'https://aistudio.google.com/apikey', keyPlaceholder: 'Enter your Gemini API key...' },
    openai: { name: 'OpenAI', color: '#10a37f', keyLink: 'https://platform.openai.com/api-keys', keyPlaceholder: 'Enter your OpenAI API key (sk-...)' },
    anthropic: { name: 'Anthropic', color: '#d97706', keyLink: 'https://console.anthropic.com/settings/keys', keyPlaceholder: 'Enter your Anthropic API key (sk-ant-...)' },
    xai: { name: 'xAI (Grok)', color: '#1DA1F2', keyLink: 'https://console.x.ai/', keyPlaceholder: 'Enter your xAI API key...' },
    groq: { name: 'Groq', color: '#f55036', keyLink: 'https://console.groq.com/keys', keyPlaceholder: 'Enter your Groq API key (gsk_...)' },
    mistral: { name: 'Mistral AI', color: '#ff7000', keyLink: 'https://console.mistral.ai/api-keys/', keyPlaceholder: 'Enter your Mistral API key...' },
    deepseek: { name: 'DeepSeek', color: '#4e6ef2', keyLink: 'https://platform.deepseek.com/api_keys', keyPlaceholder: 'Enter your DeepSeek API key...' },
    cohere: { name: 'Cohere', color: '#39594d', keyLink: 'https://dashboard.cohere.com/api-keys', keyPlaceholder: 'Enter your Cohere API key...' },
    openrouter: { name: 'OpenRouter', color: '#6366f1', keyLink: 'https://openrouter.ai/keys', keyPlaceholder: 'Enter your OpenRouter API key...' },
    together: { name: 'Together AI', color: '#0ea5e9', keyLink: 'https://api.together.xyz/settings/api-keys', keyPlaceholder: 'Enter your Together AI API key...' }
};

const AI_MODELS = {
    gemini: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.5-flash-8b'],
    openai: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo', 'o1', 'o1-mini', 'o1-pro', 'o3-mini', 'chatgpt-4o-latest'],
    anthropic: ['claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
    xai: ['grok-3', 'grok-3-mini', 'grok-2', 'grok-2-mini', 'grok-beta'],
    groq: ['llama-3.3-70b-versatile', 'llama-3.1-70b-versatile', 'llama-3.1-8b-instant', 'llama-3.2-90b-vision-preview', 'mixtral-8x7b-32768', 'gemma2-9b-it', 'qwen-2.5-72b-instruct'],
    mistral: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest', 'open-mistral-nemo', 'codestral-latest', 'pixtral-large-latest'],
    deepseek: ['deepseek-chat', 'deepseek-reasoner'],
    cohere: ['command-r-plus', 'command-r', 'command-light', 'command-a-03-2025'],
    openrouter: ['google/gemini-2.5-pro', 'openai/gpt-4o', 'anthropic/claude-sonnet-4', 'meta-llama/llama-3.3-70b-instruct', 'deepseek/deepseek-chat', 'qwen/qwen-2.5-72b-instruct', 'mistralai/mistral-large'],
    together: ['meta-llama/Llama-3.3-70B-Instruct-Turbo', 'meta-llama/Llama-3.1-405B-Instruct-Turbo', 'mistralai/Mixtral-8x7B-Instruct-v0.1', 'Qwen/Qwen2.5-72B-Instruct-Turbo', 'deepseek-ai/DeepSeek-V3', 'google/gemma-2-27b-it']
};

const MODEL_NAMES = {
    'gemini-2.5-flash': 'Gemini 2.5 Flash', 'gemini-2.5-pro': 'Gemini 2.5 Pro', 'gemini-2.0-flash': 'Gemini 2.0 Flash',
    'gemini-2.0-flash-lite': 'Gemini 2.0 Flash Lite', 'gemini-1.5-pro': 'Gemini 1.5 Pro', 'gemini-1.5-flash': 'Gemini 1.5 Flash',
    'gemini-1.5-flash-8b': 'Gemini 1.5 Flash 8B',
    'gpt-4o': 'GPT-4o', 'gpt-4o-mini': 'GPT-4o Mini', 'gpt-4-turbo': 'GPT-4 Turbo',
    'gpt-4': 'GPT-4', 'gpt-3.5-turbo': 'GPT-3.5 Turbo', 'o1': 'o1', 'o1-mini': 'o1 Mini', 'o1-pro': 'o1 Pro',
    'o3-mini': 'o3 Mini', 'chatgpt-4o-latest': 'ChatGPT-4o Latest',
    'claude-sonnet-4-20250514': 'Claude Sonnet 4', 'claude-3-5-sonnet-20241022': 'Claude 3.5 Sonnet',
    'claude-3-5-haiku-20241022': 'Claude 3.5 Haiku', 'claude-3-opus-20240229': 'Claude 3 Opus',
    'claude-3-sonnet-20240229': 'Claude 3 Sonnet', 'claude-3-haiku-20240307': 'Claude 3 Haiku',
    'grok-3': 'Grok 3', 'grok-3-mini': 'Grok 3 Mini', 'grok-2': 'Grok 2', 'grok-2-mini': 'Grok 2 Mini', 'grok-beta': 'Grok Beta',
    'llama-3.3-70b-versatile': 'LLaMA 3.3 70B', 'llama-3.1-70b-versatile': 'LLaMA 3.1 70B',
    'llama-3.1-8b-instant': 'LLaMA 3.1 8B', 'llama-3.2-90b-vision-preview': 'LLaMA 3.2 90B Vision',
    'mixtral-8x7b-32768': 'Mixtral 8x7B', 'gemma2-9b-it': 'Gemma 2 9B', 'qwen-2.5-72b-instruct': 'Qwen 2.5 72B',
    'mistral-large-latest': 'Mistral Large', 'mistral-medium-latest': 'Mistral Medium',
    'mistral-small-latest': 'Mistral Small', 'open-mistral-nemo': 'Mistral Nemo',
    'codestral-latest': 'Codestral', 'pixtral-large-latest': 'Pixtral Large',
    'deepseek-chat': 'DeepSeek V3', 'deepseek-reasoner': 'DeepSeek R1',
    'command-r-plus': 'Command R+', 'command-r': 'Command R', 'command-light': 'Command Light', 'command-a-03-2025': 'Command A',
    'google/gemini-2.5-pro': 'Gemini 2.5 Pro', 'openai/gpt-4o': 'GPT-4o', 'anthropic/claude-sonnet-4': 'Claude Sonnet 4',
    'meta-llama/llama-3.3-70b-instruct': 'LLaMA 3.3 70B', 'deepseek/deepseek-chat': 'DeepSeek V3',
    'qwen/qwen-2.5-72b-instruct': 'Qwen 2.5 72B', 'mistralai/mistral-large': 'Mistral Large',
    'meta-llama/Llama-3.3-70B-Instruct-Turbo': 'LLaMA 3.3 70B Turbo', 'meta-llama/Llama-3.1-405B-Instruct-Turbo': 'LLaMA 3.1 405B Turbo',
    'mistralai/Mixtral-8x7B-Instruct-v0.1': 'Mixtral 8x7B', 'Qwen/Qwen2.5-72B-Instruct-Turbo': 'Qwen 2.5 72B Turbo',
    'deepseek-ai/DeepSeek-V3': 'DeepSeek V3', 'google/gemma-2-27b-it': 'Gemma 2 27B'
};

const CUSTOM_MODEL_VALUE = '__custom__';

// ===== DOM References =====
// Onboarding
const onboardingView = document.getElementById('onboarding-view');
const mainView = document.getElementById('main-view');
const obProviderGrid = document.getElementById('ob-provider-grid');
const obModelSelect = document.getElementById('ob-model-select');
const obCustomModel = document.getElementById('ob-custom-model');
const obApiKey = document.getElementById('ob-api-key');
const obToggleKey = document.getElementById('ob-toggle-key');
const obResume = document.getElementById('ob-resume');
const obKeyLink = document.getElementById('ob-key-link');
const obBackBtn = document.getElementById('ob-back-btn');
const obNextBtn = document.getElementById('ob-next-btn');
const stepDots = document.querySelectorAll('.step-dot');

const stepLines = document.querySelectorAll('.step-line');

// Main view
const providerSelect = document.getElementById('provider-select');
const modelSelect = document.getElementById('model-select');
const customModelInput = document.getElementById('custom-model');
const apiKeyInput = document.getElementById('api-key-input');
const toggleKeyBtn = document.getElementById('toggle-key-btn');
const resumeInput = document.getElementById('resume-input');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const keyLink = document.getElementById('key-link');
const settingsPanel = document.getElementById('settings-panel');
const changeSettingsBtn = document.getElementById('change-settings-btn');
const providerBadge = document.getElementById('provider-badge');
const providerDot = document.getElementById('provider-dot');
const providerNameDisplay = document.getElementById('provider-name-display');
const modelNameDisplay = document.getElementById('model-name-display');

const analyzeBtn = document.getElementById('analyze-btn');
const fillBtn = document.getElementById('fill-btn');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const companyName = document.getElementById('company-name');
const roleName = document.getElementById('role-name');
const fieldCount = document.getElementById('field-count');
const progressOverlay = document.getElementById('progress-overlay');
const progressText = document.getElementById('progress-text');
const progressBar = document.getElementById('progress-bar');
const cachedIndicator = document.getElementById('cached-indicator');
const reanalyzeBtn = document.getElementById('reanalyze-btn');

// Modals
const howtoModal = document.getElementById('howto-modal');
const privacyModal = document.getElementById('privacy-modal');
const howtoBtn = document.getElementById('how-to-btn');
const closeHowto = document.getElementById('close-howto');
const closePrivacy = document.getElementById('close-privacy');
const footerHowto = document.getElementById('footer-howto');
const footerPrivacy = document.getElementById('footer-privacy');

// ===== State =====
let pageAnalysis = null;
let targetFrameId = 0;
let currentOnboardingStep = 1;
let selectedProvider = 'gemini';
let selectedModel = 'gemini-2.5-flash';

// ===== Toast =====
function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ===== Progress =====
function showProgress(text, percent = 0) {
    progressOverlay.classList.remove('hidden');
    progressText.textContent = text;
    progressBar.style.width = percent + '%';
}
function hideProgress() {
    progressOverlay.classList.add('hidden');
}
function setStatus(text, state = 'default') {
    statusText.textContent = text;
    statusDot.className = 'status-dot';
    if (state !== 'default') statusDot.classList.add(state);
}

// ===== Provider Color Helper =====
function setProviderColor(providerId) {
    const color = AI_PROVIDERS[providerId]?.color || '#6C63FF';
    document.documentElement.style.setProperty('--provider-color', color);
    if (providerDot) providerDot.style.background = color;
    if (providerDot) providerDot.style.boxShadow = `0 0 10px ${color}`;
}

// ===== Populate Model Dropdowns =====
function populateModels(selectEl, providerId, currentModel) {
    selectEl.innerHTML = '';
    const models = AI_MODELS[providerId] || [];
    let foundCurrent = false;
    models.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = MODEL_NAMES[m] || m;
        if (m === currentModel) { opt.selected = true; foundCurrent = true; }
        selectEl.appendChild(opt);
    });
    // Add ✏️ Custom option at the end
    const customOpt = document.createElement('option');
    customOpt.value = CUSTOM_MODEL_VALUE;
    customOpt.textContent = '✏️ Custom model...';
    // If the current model isn't in the list, it's custom
    if (currentModel && !foundCurrent && currentModel !== CUSTOM_MODEL_VALUE) {
        customOpt.selected = true;
    }
    selectEl.appendChild(customOpt);
}

// ===== Custom Model Toggle =====
function handleModelSelectChange(selectEl, customInput, defaultCustomValue) {
    if (selectEl.value === CUSTOM_MODEL_VALUE) {
        customInput.classList.remove('hidden');
        customInput.focus();
        if (defaultCustomValue) customInput.value = defaultCustomValue;
    } else {
        customInput.classList.add('hidden');
    }
}

function getResolvedModel(selectEl, customInput) {
    if (selectEl.value === CUSTOM_MODEL_VALUE) {
        return customInput.value.trim();
    }
    return selectEl.value;
}

// Wire up model select change events
obModelSelect.addEventListener('change', () => handleModelSelectChange(obModelSelect, obCustomModel, ''));
modelSelect.addEventListener('change', () => handleModelSelectChange(modelSelect, customModelInput, ''));

// ===== Build Provider Grid (Onboarding) =====
function buildProviderGrid() {
    obProviderGrid.innerHTML = '';
    Object.entries(AI_PROVIDERS).forEach(([id, p]) => {
        const card = document.createElement('div');
        card.className = 'provider-card';
        card.style.setProperty('--provider-color', p.color);
        card.dataset.provider = id;
        card.innerHTML = `
            <div class="provider-card-dot" style="background:${p.color};box-shadow:0 0 8px ${p.color}"></div>
            <span class="provider-card-name">${p.name}</span>
        `;
        card.addEventListener('click', () => {
            document.querySelectorAll('.provider-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedProvider = id;
            populateModels(obModelSelect, id, AI_MODELS[id][0]);
            selectedModel = AI_MODELS[id][0];

            // Hide custom input when switching providers
            obCustomModel.classList.add('hidden');
            obCustomModel.value = '';

            obApiKey.placeholder = p.keyPlaceholder;
            obKeyLink.href = p.keyLink;
            setProviderColor(id);
        });
        obProviderGrid.appendChild(card);
    });
}

// ===== Build Provider Select (Settings) =====
function buildProviderSelect() {
    providerSelect.innerHTML = '';
    Object.entries(AI_PROVIDERS).forEach(([id, p]) => {
        const opt = document.createElement('option');
        opt.value = id;
        opt.textContent = p.name;
        providerSelect.appendChild(opt);
    });
}

// ===== Onboarding Navigation =====
function setOnboardingStep(step) {
    currentOnboardingStep = step;

    // Update step dots
    stepDots.forEach((dot, i) => {
        dot.classList.remove('active', 'done');
        if (i + 1 < step) dot.classList.add('done');
        if (i + 1 === step) dot.classList.add('active');
    });

    // Update step lines
    stepLines.forEach((line, i) => {
        line.classList.remove('done');
        if (i + 1 < step) line.classList.add('done');
    });

    // Show/hide steps
    document.querySelectorAll('.onboarding-step').forEach(s => s.classList.remove('active'));
    const activeStep = document.getElementById(`ob-step-${step}`);
    if (activeStep) activeStep.classList.add('active');

    // Update buttons
    obBackBtn.classList.toggle('hidden', step === 1);
    obNextBtn.textContent = step === 3 ? 'Get Started' : 'Next';
}

obBackBtn.addEventListener('click', () => {
    if (currentOnboardingStep > 1) setOnboardingStep(currentOnboardingStep - 1);
});

obNextBtn.addEventListener('click', async () => {
    if (currentOnboardingStep === 1) {
        if (!selectedProvider) {
            showToast('Please select a provider', 'error');
            return;
        }
        setOnboardingStep(2);
    } else if (currentOnboardingStep === 2) {
        const key = obApiKey.value.trim();
        if (!key) {
            showToast('Please enter your API key', 'error');
            return;
        }
        selectedModel = getResolvedModel(obModelSelect, obCustomModel);
        if (!selectedModel) {
            showToast('Please enter a model name', 'error');
            return;
        }
        setOnboardingStep(3);
    } else if (currentOnboardingStep === 3) {
        const resume = obResume.value.trim();
        if (!resume) {
            showToast('Please paste your resume', 'error');
            return;
        }

        // Save everything
        await chrome.storage.local.set({
            aiProvider: selectedProvider,
            aiModel: selectedModel,
            apiKey: obApiKey.value.trim(),
            resumeData: resume,
            onboardingDone: true
        });

        showToast('Setup complete!', 'success');
        showMainView();
    }
});

obToggleKey.addEventListener('click', () => {
    obApiKey.type = obApiKey.type === 'password' ? 'text' : 'password';
});

// ===== View Management =====
function showOnboarding() {
    onboardingView.classList.remove('hidden');
    mainView.classList.add('hidden');
    buildProviderGrid();
    setOnboardingStep(1);

    // Pre-select Gemini
    setTimeout(() => {
        const geminiCard = obProviderGrid.querySelector('[data-provider="gemini"]');
        if (geminiCard) geminiCard.click();
    }, 50);
}

function showMainView() {
    onboardingView.classList.add('hidden');
    mainView.classList.remove('hidden');
    loadMainViewSettings();
}

async function loadMainViewSettings() {
    const data = await chrome.storage.local.get(['aiProvider', 'aiModel', 'apiKey', 'resumeData']);

    selectedProvider = data.aiProvider || 'gemini';
    selectedModel = data.aiModel || 'gemini-2.5-flash';

    // Update provider badge
    const provInfo = AI_PROVIDERS[selectedProvider];
    providerNameDisplay.textContent = provInfo?.name || 'Gemini';
    modelNameDisplay.textContent = MODEL_NAMES[selectedModel] || selectedModel;
    setProviderColor(selectedProvider);

    // Populate settings panel
    buildProviderSelect();
    providerSelect.value = selectedProvider;
    populateModels(modelSelect, selectedProvider, selectedModel);

    // Handle custom model state restoration
    if (modelSelect.value === CUSTOM_MODEL_VALUE) {
        handleModelSelectChange(modelSelect, customModelInput, selectedModel);
    } else {
        customModelInput.classList.add('hidden');
    }

    apiKeyInput.value = data.apiKey || '';
    apiKeyInput.placeholder = provInfo?.keyPlaceholder || 'Enter your API key...';
    keyLink.href = provInfo?.keyLink || '#';
    resumeInput.value = data.resumeData || '';

    // Status
    if (data.apiKey && data.resumeData) {
        setStatus('Ready – Analyze a page to start', 'active');
    }
}

// ===== Settings Panel =====
changeSettingsBtn.addEventListener('click', () => {
    const isCollapsed = settingsPanel.classList.contains('collapsed');
    if (isCollapsed) {
        settingsPanel.classList.remove('collapsed');
    } else {
        settingsPanel.classList.add('collapsed');
    }
});

providerSelect.addEventListener('change', () => {
    const prov = providerSelect.value;
    const provInfo = AI_PROVIDERS[prov];
    populateModels(modelSelect, prov, AI_MODELS[prov][0]);
    customModelInput.classList.add('hidden');
    customModelInput.value = '';
    apiKeyInput.placeholder = provInfo?.keyPlaceholder || 'Enter your API key...';
    keyLink.href = provInfo?.keyLink || '#';
    setProviderColor(prov);
});

toggleKeyBtn.addEventListener('click', () => {
    apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
});

saveSettingsBtn.addEventListener('click', async () => {
    const prov = providerSelect.value;
    const mod = getResolvedModel(modelSelect, customModelInput);
    const key = apiKeyInput.value.trim();
    const resume = resumeInput.value.trim();

    if (!key) {
        showToast('Please enter an API key', 'error');
        return;
    }
    if (!resume) {
        showToast('Please paste your resume', 'error');
        return;
    }
    if (!mod) {
        showToast('Please enter a model name', 'error');
        return;
    }

    selectedProvider = prov;
    selectedModel = mod;

    await chrome.storage.local.set({
        aiProvider: prov,
        aiModel: mod,
        apiKey: key,
        resumeData: resume,
        onboardingDone: true
    });

    // Update badge
    const provInfo = AI_PROVIDERS[prov];
    providerNameDisplay.textContent = provInfo?.name || prov;
    modelNameDisplay.textContent = MODEL_NAMES[mod] || mod;
    setProviderColor(prov);

    settingsPanel.classList.add('collapsed');
    setStatus('Ready – Analyze a page to start', 'active');
    showToast('Settings saved!', 'success');
});

// ===== Modals =====
howtoBtn.addEventListener('click', () => howtoModal.classList.remove('hidden'));
closeHowto.addEventListener('click', () => howtoModal.classList.add('hidden'));
footerHowto.addEventListener('click', (e) => { e.preventDefault(); howtoModal.classList.remove('hidden'); });
footerPrivacy.addEventListener('click', (e) => { e.preventDefault(); privacyModal.classList.remove('hidden'); });
closePrivacy.addEventListener('click', () => privacyModal.classList.add('hidden'));

// Close modals on overlay click
howtoModal.addEventListener('click', (e) => { if (e.target === howtoModal) howtoModal.classList.add('hidden'); });
privacyModal.addEventListener('click', (e) => { if (e.target === privacyModal) privacyModal.classList.add('hidden'); });

// ===== Inject Content Script =====
async function ensureContentScriptInjected(tabId) {
    try {
        await chrome.tabs.sendMessage(tabId, { action: 'ping' });
        return true;
    } catch (e) {
        try {
            await chrome.scripting.executeScript({
                target: { tabId, allFrames: true },
                files: ['content.js']
            });
            await chrome.scripting.insertCSS({
                target: { tabId, allFrames: true },
                files: ['content.css']
            });
            // Give the script a moment to initialize listeners
            await new Promise(r => setTimeout(r, 100));
            return true;
        } catch (err) {
            console.error('Injection failed:', err);
            return false;
        }
    }
}

async function getActiveTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', async () => {
    const data = await chrome.storage.local.get(['onboardingDone', 'aiProvider', 'aiModel', 'apiKey', 'resumeData']);

    if (!data.onboardingDone || !data.apiKey || !data.resumeData) {
        showOnboarding();
    } else {
        showMainView();
    }

    // Restore cached analysis
    try {
        const analysisResult = await chrome.runtime.sendMessage({ action: 'getAnalysis' });
        if (analysisResult && analysisResult.success && analysisResult.data) {
            restoreCachedAnalysis(analysisResult.data);
        }
    } catch (e) { }
});

function restoreCachedAnalysis(cached) {
    pageAnalysis = {
        fields: [],
        companyContext: cached.context,
        cachedFillData: cached.fillData
    };
    targetFrameId = cached.frameId || 0;

    companyName.textContent = cached.context?.company || 'Unknown';
    roleName.textContent = cached.context?.role || 'Unknown';
    fieldCount.textContent = (cached.fieldCount || 0) + ' fields';

    cachedIndicator.classList.remove('hidden');
    setStatus('Previous analysis loaded – ready to fill', 'success');
    fillBtn.disabled = false;
}

// ===== Re-analyze =====
reanalyzeBtn.addEventListener('click', () => {
    cachedIndicator.classList.add('hidden');
    pageAnalysis = null;
    fillBtn.disabled = true;
    companyName.textContent = '–';
    roleName.textContent = '–';
    fieldCount.textContent = '–';
    setStatus('Ready to analyze', 'default');
    analyzeBtn.click();
});

// ===== Find Best Frame =====
async function findBestFrame(tabId) {
    try {
        const results = await chrome.scripting.executeScript({
            target: { tabId, allFrames: true },
            func: () => {
                const visibleInputs = document.querySelectorAll('input:not([type="hidden"]), textarea, select, [contenteditable="true"]');
                let count = 0;
                for (const el of visibleInputs) {
                    if (el.offsetParent !== null) count++;
                }
                return {
                    frameCount: count,
                    isIframe: window !== top,
                    url: window.location.href
                };
            }
        });

        if (!results || results.length === 0) return 0;

        const sorted = results.sort((a, b) => (b.result?.frameCount || 0) - (a.result?.frameCount || 0));
        const best = sorted[0];

        if ((best.result?.frameCount || 0) > 0) {
            return best.frameId;
        }
        return 0;
    } catch (e) {
        console.error('Frame search failed:', e);
        return 0;
    }
}

// ===== Analyze Page =====
analyzeBtn.addEventListener('click', async () => {
    const data = await chrome.storage.local.get(['apiKey', 'resumeData', 'aiProvider', 'aiModel']);

    if (!data.apiKey) {
        showToast('Save your API key first', 'error');
        settingsPanel.classList.remove('collapsed');
        return;
    }
    if (!data.resumeData) {
        showToast('Save your resume first', 'error');
        settingsPanel.classList.remove('collapsed');
        return;
    }

    const tab = await getActiveTab();
    if (!tab) return;

    if (tab.url.startsWith('chrome') || tab.url.startsWith('edge') || tab.url.startsWith('about')) {
        showToast('Navigate to a job page first', 'error');
        return;
    }

    showProgress('Scanning ALL frames for forms...', 10);
    setStatus('Scanning page & iframes...', 'working');
    cachedIndicator.classList.add('hidden');

    try {
        const injected = await ensureContentScriptInjected(tab.id);
        if (!injected) {
            throw new Error('Could not inject script. Try refreshing the page.');
        }

        targetFrameId = await findBestFrame(tab.id);
        showProgress('Analyzing form fields...', 25);

        const response = await chrome.tabs.sendMessage(
            tab.id,
            { action: 'analyzePage' },
            { frameId: targetFrameId }
        ).catch(err => {
            if (err.message.includes('Receiving end does not exist') || err.message.includes('Could not establish connection')) {
                throw new Error('Please refresh the page and try again.');
            }
            throw err;
        });

        if (!response || !response.success) {
            throw new Error(response?.error || 'Page scan failed. Try refreshing.');
        }

        pageAnalysis = response.data;
        if (!pageAnalysis.fields || pageAnalysis.fields.length === 0) {
            showProgress('No fields found', 100);
            setStatus('No form fields found', 'error');
            showToast('No form fields detected.', 'error');
            hideProgress();
            return;
        }

        const providerName = AI_PROVIDERS[data.aiProvider || 'gemini']?.name || 'AI';
        showProgress(`Analyzing with ${providerName}...`, 50);

        // AI Analysis – pass provider & model
        const aiResponse = await chrome.runtime.sendMessage({
            action: 'analyzeAndPrepare',
            pageData: pageAnalysis,
            resumeData: data.resumeData,
            apiKey: data.apiKey,
            provider: data.aiProvider || 'gemini',
            model: data.aiModel || 'gemini-2.5-flash'
        });

        if (!aiResponse || !aiResponse.success) throw new Error(aiResponse?.error || 'AI analysis failed');

        showProgress('Ready!', 100);

        const ctx = aiResponse.context;
        companyName.textContent = ctx.company || 'Unknown';
        roleName.textContent = ctx.role || 'Unknown';
        fieldCount.textContent = (pageAnalysis.fields?.length || 0) + ' fields';

        pageAnalysis.companyContext = ctx;
        pageAnalysis.cachedFillData = aiResponse.fillData;

        const analysisData = {
            context: ctx,
            fillData: aiResponse.fillData,
            pageUrl: pageAnalysis.url,
            pageTitle: pageAnalysis.title,
            fieldCount: pageAnalysis.fields.length,
            timestamp: Date.now(),
            frameId: targetFrameId
        };
        await chrome.storage.session.set({ lastAnalysis: analysisData });

        setStatus('Ready to fill – click Auto-Fill', 'success');
        fillBtn.disabled = false;
        showToast('Analyzed! Click Auto-Fill to fill the form.', 'success');

    } catch (err) {
        console.error('Analysis error:', err);
        setStatus('Analysis failed', 'error');
        showToast(err.message || 'Analysis failed', 'error');
    } finally {
        setTimeout(hideProgress, 400);
    }
});

// ===== Fill Form =====
fillBtn.addEventListener('click', async () => {
    if (!pageAnalysis || !pageAnalysis.cachedFillData) return;

    showProgress('Filling fields...', 20);
    setStatus('Filling form...', 'working');

    try {
        const tab = await getActiveTab();

        const contentResponse = await chrome.tabs.sendMessage(
            tab.id,
            { action: 'fillForm', fillData: pageAnalysis.cachedFillData },
            { frameId: targetFrameId }
        );

        if (!contentResponse || !contentResponse.success) throw new Error(contentResponse?.error || 'Failed to fill');

        showProgress('Done!', 100);
        setStatus(`Filled ${contentResponse.filledCount}/${contentResponse.totalCount} fields`, 'success');
        showToast(`Filled ${contentResponse.filledCount} fields. VERIFY!`, 'success');
    } catch (err) {
        console.error('Fill error:', err);
        setStatus('Fill failed', 'error');
        showToast('Fill failed', 'error');
    } finally {
        setTimeout(hideProgress, 400);
    }
});
