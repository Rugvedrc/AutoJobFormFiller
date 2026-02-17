// ===== Background Service Worker =====
// Handles multi-provider AI API calls, side panel management, and session state persistence

// ===== Provider Configuration =====
const AI_PROVIDERS = {
    gemini: {
        name: 'Google Gemini',
        models: [
            { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
            { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
            { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
            { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
            { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash' }
        ],
        keyPlaceholder: 'Enter your Gemini API key...',
        keyLink: 'https://aistudio.google.com/apikey',
        color: '#4285F4'
    },
    openai: {
        name: 'OpenAI',
        models: [
            { id: 'gpt-4o', name: 'GPT-4o' },
            { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
            { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
            { id: 'gpt-4', name: 'GPT-4' },
            { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
            { id: 'o1', name: 'o1' },
            { id: 'o1-mini', name: 'o1 Mini' },
            { id: 'o3-mini', name: 'o3 Mini' }
        ],
        keyPlaceholder: 'Enter your OpenAI API key (sk-...)',
        keyLink: 'https://platform.openai.com/api-keys',
        color: '#10a37f'
    },
    anthropic: {
        name: 'Anthropic',
        models: [
            { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4' },
            { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
            { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku' },
            { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
            { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet' },
            { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku' }
        ],
        keyPlaceholder: 'Enter your Anthropic API key (sk-ant-...)',
        keyLink: 'https://console.anthropic.com/settings/keys',
        color: '#d97706'
    },
    xai: {
        name: 'xAI (Grok)',
        models: [
            { id: 'grok-2', name: 'Grok 2' },
            { id: 'grok-2-mini', name: 'Grok 2 Mini' },
            { id: 'grok-beta', name: 'Grok Beta' }
        ],
        keyPlaceholder: 'Enter your xAI API key...',
        keyLink: 'https://console.x.ai/',
        color: '#1DA1F2'
    },
    groq: {
        name: 'Groq',
        models: [
            { id: 'llama-3.3-70b-versatile', name: 'LLaMA 3.3 70B' },
            { id: 'llama-3.1-70b-versatile', name: 'LLaMA 3.1 70B' },
            { id: 'llama-3.1-8b-instant', name: 'LLaMA 3.1 8B' },
            { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
            { id: 'gemma2-9b-it', name: 'Gemma 2 9B' }
        ],
        keyPlaceholder: 'Enter your Groq API key (gsk_...)',
        keyLink: 'https://console.groq.com/keys',
        color: '#f55036'
    },
    mistral: {
        name: 'Mistral AI',
        models: [
            { id: 'mistral-large-latest', name: 'Mistral Large' },
            { id: 'mistral-medium-latest', name: 'Mistral Medium' },
            { id: 'mistral-small-latest', name: 'Mistral Small' },
            { id: 'open-mistral-nemo', name: 'Mistral Nemo' }
        ],
        keyPlaceholder: 'Enter your Mistral API key...',
        keyLink: 'https://console.mistral.ai/api-keys/',
        color: '#ff7000'
    },
    deepseek: {
        name: 'DeepSeek',
        models: [
            { id: 'deepseek-chat', name: 'DeepSeek Chat (V3)' },
            { id: 'deepseek-reasoner', name: 'DeepSeek Reasoner (R1)' }
        ],
        keyPlaceholder: 'Enter your DeepSeek API key...',
        keyLink: 'https://platform.deepseek.com/api_keys',
        color: '#4e6ef2'
    },
    cohere: {
        name: 'Cohere',
        models: [
            { id: 'command-r-plus', name: 'Command R+' },
            { id: 'command-r', name: 'Command R' },
            { id: 'command-light', name: 'Command Light' }
        ],
        keyPlaceholder: 'Enter your Cohere API key...',
        keyLink: 'https://dashboard.cohere.com/api-keys',
        color: '#39594d'
    },
    openrouter: {
        name: 'OpenRouter',
        models: [
            { id: 'google/gemini-2.5-pro', name: 'Gemini 2.5 Pro' },
            { id: 'openai/gpt-4o', name: 'GPT-4o' },
            { id: 'anthropic/claude-sonnet-4', name: 'Claude Sonnet 4' },
            { id: 'meta-llama/llama-3.3-70b-instruct', name: 'LLaMA 3.3 70B' },
            { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3' },
            { id: 'qwen/qwen-2.5-72b-instruct', name: 'Qwen 2.5 72B' },
            { id: 'mistralai/mistral-large', name: 'Mistral Large' }
        ],
        keyPlaceholder: 'Enter your OpenRouter API key...',
        keyLink: 'https://openrouter.ai/keys',
        color: '#6366f1'
    },
    together: {
        name: 'Together AI',
        models: [
            { id: 'meta-llama/Llama-3.3-70B-Instruct-Turbo', name: 'LLaMA 3.3 70B Turbo' },
            { id: 'meta-llama/Llama-3.1-405B-Instruct-Turbo', name: 'LLaMA 3.1 405B Turbo' },
            { id: 'mistralai/Mixtral-8x7B-Instruct-v0.1', name: 'Mixtral 8x7B' },
            { id: 'Qwen/Qwen2.5-72B-Instruct-Turbo', name: 'Qwen 2.5 72B Turbo' },
            { id: 'deepseek-ai/DeepSeek-V3', name: 'DeepSeek V3' },
            { id: 'google/gemma-2-27b-it', name: 'Gemma 2 27B' }
        ],
        keyPlaceholder: 'Enter your Together AI API key...',
        keyLink: 'https://api.together.xyz/settings/api-keys',
        color: '#0ea5e9'
    }
};

// ===== Side Panel Setup =====
chrome.action.onClicked.addListener(async (tab) => {
    try {
        await chrome.sidePanel.open({ tabId: tab.id });
    } catch (err) {
        try {
            await chrome.sidePanel.open({ windowId: tab.windowId });
        } catch (e) {
            console.error('Failed to open side panel:', e);
        }
    }
});

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => { });

// ===== Message Handler =====
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const handlers = {
        'extractResume': handleExtractResume,
        'analyzeAndPrepare': handleAnalyzeAndPrepare,
        'saveAnalysis': handleSaveAnalysis,
        'getAnalysis': handleGetAnalysis,
        'clearAnalysis': handleClearAnalysis,
        'getProviders': handleGetProviders
    };

    const handler = handlers[message.action];
    if (handler) {
        handler(message).then(sendResponse).catch(err => {
            sendResponse({ success: false, error: err.message });
        });
        return true;
    }
});

// ===== Get Providers Config =====
async function handleGetProviders() {
    return { success: true, providers: AI_PROVIDERS };
}

// ===== Session State Persistence =====
async function handleSaveAnalysis(message) {
    const { analysisData } = message;
    analysisData.timestamp = Date.now();
    await chrome.storage.session.set({ lastAnalysis: analysisData });
    return { success: true };
}

async function handleGetAnalysis() {
    const data = await chrome.storage.session.get(['lastAnalysis']);
    if (data.lastAnalysis) {
        const age = Date.now() - (data.lastAnalysis.timestamp || 0);
        const MAX_AGE = 30 * 60 * 1000;
        if (age < MAX_AGE) {
            return { success: true, data: data.lastAnalysis };
        }
        await chrome.storage.session.remove(['lastAnalysis']);
    }
    return { success: false, error: 'No recent analysis found' };
}

async function handleClearAnalysis() {
    await chrome.storage.session.remove(['lastAnalysis']);
    return { success: true };
}

// ===== Universal AI Router =====
async function callAI(provider, model, apiKey, prompt, jsonMode = true) {
    switch (provider) {
        case 'gemini':
            return callGemini(model, apiKey, prompt, jsonMode);
        case 'anthropic':
            return callAnthropic(model, apiKey, prompt, jsonMode);
        case 'cohere':
            return callCohere(model, apiKey, prompt, jsonMode);
        default:
            // OpenAI-compatible: openai, xai, groq, mistral, deepseek, openrouter, together
            return callOpenAICompatible(provider, model, apiKey, prompt, jsonMode);
    }
}

// ===== Gemini API =====
function getGeminiUrl(model) {
    return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

async function callGemini(model, apiKey, prompt, jsonMode = true) {
    const url = `${getGeminiUrl(model)}?key=${apiKey}`;
    const config = { temperature: 0.35, topP: 0.85, maxOutputTokens: 8192 };
    if (jsonMode) config.responseMimeType = "application/json";

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: config
        })
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Gemini API error (${response.status}): ${errBody.substring(0, 200)}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');

    return jsonMode ? parseJSON(text) : text;
}

// ===== OpenAI-Compatible API (OpenAI, xAI, Groq, Mistral, DeepSeek, OpenRouter, Together) =====
function getOpenAICompatibleUrl(provider) {
    const urls = {
        openai: 'https://api.openai.com/v1/chat/completions',
        xai: 'https://api.x.ai/v1/chat/completions',
        groq: 'https://api.groq.com/openai/v1/chat/completions',
        mistral: 'https://api.mistral.ai/v1/chat/completions',
        deepseek: 'https://api.deepseek.com/v1/chat/completions',
        openrouter: 'https://openrouter.ai/api/v1/chat/completions',
        together: 'https://api.together.xyz/v1/chat/completions'
    };
    return urls[provider];
}

async function callOpenAICompatible(provider, model, apiKey, prompt, jsonMode = true) {
    const url = getOpenAICompatibleUrl(provider);
    const body = {
        model: model,
        messages: [
            { role: 'system', content: 'You are a helpful assistant that fills job application forms. Always respond with valid JSON when asked.' },
            { role: 'user', content: prompt }
        ],
        temperature: 0.35,
        max_tokens: 8192
    };

    if (jsonMode && provider !== 'groq') {
        body.response_format = { type: 'json_object' };
    }

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`${AI_PROVIDERS[provider]?.name || provider} API error (${response.status}): ${errBody.substring(0, 200)}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error(`Empty response from ${AI_PROVIDERS[provider]?.name || provider}`);

    return jsonMode ? parseJSON(text) : text;
}

// ===== Anthropic API =====
async function callAnthropic(model, apiKey, prompt, jsonMode = true) {
    const url = 'https://api.anthropic.com/v1/messages';

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
            model: model,
            max_tokens: 8192,
            messages: [
                { role: 'user', content: prompt }
            ],
            system: 'You are a helpful assistant that fills job application forms. Always respond with valid JSON when asked.'
        })
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Anthropic API error (${response.status}): ${errBody.substring(0, 200)}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text;
    if (!text) throw new Error('Empty response from Anthropic');

    return jsonMode ? parseJSON(text) : text;
}

// ===== Cohere API =====
async function callCohere(model, apiKey, prompt, jsonMode = true) {
    const url = 'https://api.cohere.com/v2/chat';

    const body = {
        model: model,
        messages: [
            { role: 'system', content: 'You are a helpful assistant that fills job application forms. Always respond with valid JSON when asked.' },
            { role: 'user', content: prompt }
        ]
    };

    if (jsonMode) {
        body.response_format = { type: 'json_object' };
    }

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Cohere API error (${response.status}): ${errBody.substring(0, 200)}`);
    }

    const data = await response.json();
    const text = data.message?.content?.[0]?.text;
    if (!text) throw new Error('Empty response from Cohere');

    return jsonMode ? parseJSON(text) : text;
}

// ===== JSON Parser (shared) =====
function parseJSON(text) {
    try {
        return JSON.parse(text);
    } catch {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try { return JSON.parse(jsonMatch[0]); } catch { }
        }
        const arrMatch = text.match(/\[[\s\S]*\]/);
        if (arrMatch) {
            try { return { fills: JSON.parse(arrMatch[0]) }; } catch { }
        }
        throw new Error('Could not parse AI response as JSON');
    }
}

// ===== Extract Resume =====
async function handleExtractResume(message) {
    const { pdfBase64, mimeType, apiKey, provider, model } = message;
    const prov = provider || 'gemini';
    const mod = model || 'gemini-2.5-flash';

    const prompt = `Extract ALL text and information from this resume. Return it as clean, well-structured plain text. Preserve all details including:
- Full name, email, phone, links (LinkedIn, GitHub, portfolio, etc.)
- Professional summary
- All skills and technologies
- Complete work experience with company names, roles, dates, and all bullet points
- All projects with descriptions, technologies, and achievements
- Education details with institutions, degrees, scores/GPA, years
- Certifications, achievements, publications, positions of responsibility
- Any other information present

Format it clearly with section headers. Do NOT use markdown formatting (no asterisks, no hash symbols). Use plain text with clear section labels.`;

    // For Gemini with PDF, use the multimodal approach
    if (prov === 'gemini' && pdfBase64) {
        const url = `${getGeminiUrl(mod)}?key=${apiKey}`;
        const config = { temperature: 0.35, topP: 0.85, maxOutputTokens: 8192 };

        const parts = [
            { text: prompt },
            { inlineData: { mimeType, data: pdfBase64 } }
        ];

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts }],
                generationConfig: config
            })
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`Gemini API error (${response.status}): ${errBody.substring(0, 200)}`);
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('Empty response from Gemini');
        return { success: true, text };
    }

    // For non-Gemini or text-based resume
    const text = await callAI(prov, mod, apiKey, prompt, false);
    return { success: true, text };
}

// ===== Combined Analyze + Prepare Fill Data =====
async function handleAnalyzeAndPrepare(message) {
    const { pageData, resumeData, apiKey, provider, model } = message;
    const prov = provider || 'gemini';
    const mod = model || 'gemini-2.5-flash';

    const fieldsDescription = pageData.fields?.map((f, i) => {
        let desc = `[${i}] "${f.label}" | type=${f.type} | tag=${f.tagName}`;
        if (f.placeholder) desc += ` | hint="${f.placeholder}"`;
        if (f.maxLength) desc += ` | maxLen=${f.maxLength}`;
        if (f.charLimitDisplay) desc += ` | charDisplay="${f.charLimitDisplay}"`;
        if (f.required) desc += ` | REQUIRED`;
        if (f.currentValue) desc += ` | current="${f.currentValue}"`;
        if (f.helperText) desc += ` | helper="${f.helperText}"`;
        if (f.options?.length) desc += ` | options=[${f.options.map(o => `"${o}"`).join(', ')}]`;
        if (f.isCheckboxGroup) desc += ` | CHECKBOX_GROUP`;
        return desc;
    }).join('\n') || 'No fields found';

    const prompt = `You are an elite career advisor helping a candidate fill a job application form. You must MAXIMIZE their selection chances. Every answer must sound natural, professional, and human-written.

PAGE CONTEXT:
URL: ${pageData.url}
Title: ${pageData.title}
Meta: ${pageData.metaDescription || 'N/A'}
Page Text: ${pageData.textSnippets?.slice(0, 12).join(' | ') || 'N/A'}
${pageData.jobDescription ? 'Job Description:\n' + pageData.jobDescription.substring(0, 2000) : ''}

CANDIDATE RESUME:
${resumeData}

FORM FIELDS:
${fieldsDescription}

RESPOND WITH THIS EXACT JSON:
{
  "context": {
    "company": "Company name",
    "role": "Exact role title",
    "applicationType": "Job/Internship/Other"
  },
  "fills": [
    {
      "fieldIndex": 0,
      "value": "the answer"
    }
  ]
}

============================================
CRITICAL: NAME FIELD SEPARATION RULES
============================================
When you see a full name like "Rugved Rajesh Chandekar" in the resume, you MUST intelligently split it:
- First Name / Given Name = "Rugved" (the first word)
- Middle Name / Father's Name / Father Name / Guardian Name = "Rajesh" (the middle word — this is typically the father's first name in Indian naming conventions)
- Last Name / Surname / Family Name = "Chandekar" (the last word)
- Full Name = "Rugved Rajesh Chandekar"

If a field says "Father's Name" or "Father Name" or "Guardian Name", put the MIDDLE name from the full name (e.g., "Rajesh").
If a field says "First Name", put ONLY the first part (e.g., "Rugved").
If a field says "Last Name" or "Surname", put ONLY the last part (e.g., "Chandekar").
If a field says just "Name" without specifying first/last, put the FULL name.

============================================
CRITICAL: COUNTRY & NATIONALITY INFERENCE
============================================
Infer the candidate's country and nationality from their resume:
- Cities like "Chh. Sambhajinagar", "Mumbai", "Bangalore", "Delhi", "Pune", "Hyderabad" → Country = India, Nationality = Indian
- Educational institutes with "India", "Indian", state names (Maharashtra, Karnataka, etc.) → Country = India
- Exam references like ICSE, CBSE, HSC, SSC, JEE, GATE, CCAT → Country = India
- If country/nationality field is a dropdown, pick "India" or "Indian" from options
- Phone country code for India: +91

============================================
CRITICAL: OTHER SMART INFERENCES
============================================
Gender: For Indian names, "Rugved" is typically male. If unsure, pick "Male" or "Prefer not to say".
Current Location / City: Use the city from the most recent education/experience (e.g., "Chh. Sambhajinagar") or "Aurangabad" (older name).
State: If the city is "Chh. Sambhajinagar"/"Aurangabad" → State = "Maharashtra"
Phone Number: If resume has a phone, use it. If not, leave empty or skip.
Current CTC / Expected CTC / Salary: For fresh graduates/interns, use "0" or "Not Applicable" or the lowest option.
Notice Period: For students/fresh grads, use "Immediately available" or "0 days" or the shortest option.
Experience: For students with only internships, use "0-1 years" or "Fresher" or the lowest option.
Date of Birth: Skip if not in resume (never make up a DOB).

============================================
CHARACTER LIMITS
============================================
- If maxLen is specified, your answer MUST be shorter than that. No exceptions.
- If maxLen=50, use at most 47 characters. If maxLen=150, use at most 145.
- Count every character including spaces.

============================================
WRITING STYLE
============================================
- Write like a confident professional, NOT like an AI or template.
- NEVER use asterisks, bullet points, markdown, or special formatting.
- No "Dear hiring manager" unless it is a cover letter field.
- Clear, direct, impactful sentences with active voice.
- Quantify achievements when possible.

============================================
FIELD-SPECIFIC RULES
============================================
- Name fields: Split correctly per the NAME SEPARATION RULES above.
- Email/phone: Exact values from resume.
- LinkedIn/GitHub/Portfolio URLs: Exact URLs from resume.
- Dropdowns/Select: Return the EXACT text of the best matching option. If the exact value isn't in options, pick the CLOSEST match. For country "India", try "India", "INDIA", "india". For experience level, pick closest.
- Radio buttons: Return the EXACT text of the best matching option.
- Single checkbox: "true" to check it. Check yes for agreements, consent, terms.
- Checkbox groups: Return an array like ["Option A", "Option C"].
- Date fields: Use YYYY-MM-DD format.
- Number fields: Provide a reasonable number.

============================================
ANSWER STRATEGY
============================================
- "Tell me about yourself" / "Why hire you": Lead with most impressive relevant achievement. No life story.
- "Why this company": Reference specific company products/mission. Show alignment.
- "Cover letter": 3-4 sentences max. Achievement hook → role fit → enthusiasm → forward statement.
- "Strengths/Skills": Match this role. One-line proof each.
- "Weakness": Non-critical area with growth plan.
- "Experience" descriptions: Action verb + metrics + role relevance.
- "Salary expectations": Reasonable range for role level and industry.
- "Availability": "Immediately available" or "Within 2 weeks".
- "Years of experience" dropdowns: Closest option to actual experience.

============================================
SKIP RULES
============================================
- Skip fields where currentValue is already filled with real data.
- Do NOT fill password or file upload fields.
- Include ALL other fields in fills array.`;

    const result = await callAI(prov, mod, apiKey, prompt, true);

    // Save analysis to session storage
    const analysisData = {
        context: result.context || { company: 'Unknown', role: 'Unknown' },
        fillData: result,
        pageUrl: pageData.url,
        pageTitle: pageData.title,
        fieldCount: pageData.fields?.length || 0,
        timestamp: Date.now()
    };

    try {
        await chrome.storage.session.set({ lastAnalysis: analysisData });
    } catch (e) {
        console.warn('Failed to save analysis to session:', e);
    }

    return {
        success: true,
        context: result.context || { company: 'Unknown', role: 'Unknown' },
        fillData: result
    };
}
