# AutoApply: AI Job Application Form Filler (Chrome Extension)

<!-- overview -->
**An open-source Chrome extension (Manifest V3) that fills job application forms from your resume** using Gemini, OpenAI, Claude, Groq, DeepSeek or another supported model. It never submits for you.

<!-- /overview -->

A Chrome extension that intelligently auto-fills job application forms using your resume and **any AI model** of your choice.

## 🚀 What's New in v4.0

- **10 AI Providers** – Google Gemini, OpenAI, Claude, Grok, Groq, Mistral, DeepSeek, Cohere, OpenRouter, Together AI
- **Custom Models** – Use any model ID (e.g., your fine-tuned models)
- **All Models Available** – Every model from each provider, plus "Custom" option
- **Onboarding Wizard** – 3-step setup for first-time users
- **Premium Dark UI** – Redesigned with glassmorphism, micro-animations, and provider-specific theming
- **Privacy First** – Complete privacy policy, no data collection, everything stored locally

## Supported AI Providers & Models

| Provider | Models |
|----------|--------|
| **Google Gemini** | 2.5 Flash, 2.5 Pro, 2.0 Flash, 1.5 Pro, 1.5 Flash, 1.5 Flash 8B |
| **OpenAI** | GPT-4o, GPT-4o Mini, GPT-4 Turbo, GPT-4, o1, o1 Mini, o1 Pro, o3 Mini |
| **Anthropic** | Claude Sonnet 4, Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus/Sonnet/Haiku |
| **xAI (Grok)** | Grok 3, Grok 3 Mini, Grok 2, Grok 2 Mini, Grok Beta |
| **Groq** | LLaMA 3.3 70B, LLaMA 3.1 70B/8B, Mixtral 8x7B, Gemma 2 9B, Qwen 2.5 72B |
| **Mistral** | Large, Medium, Small, Nemo, Codestral, Pixtral |
| **DeepSeek** | V3 (Chat), R1 (Reasoner) |
| **Cohere** | Command R+, Command R, Command Light, Command A |
| **OpenRouter** | Aggregator for Gemini, GPT-4, Claude, Llama 3, DeepSeek, etc. |
| **Together AI** | Llama 3.3, Mixtral, Qwen 2.5, DeepSeek V3, Gemma 2 |

> **Note:** Use the "✏️ Custom model..." option to type ANY model ID supported by your provider.

## Features

- Choose any AI provider and model — switch anytime
- AI analyzes company, role, and form context from the page
- Generates tailored, professional answers for every field
- Handles text inputs, textareas, dropdowns, radio buttons, checkboxes, and custom components
- Respects character limits strictly
- Detects and expands dynamic fields (clicks "Add" buttons)
- Works across iframes (e.g., Swiggy/MyNextHire, Greenhouse)
- Never auto-submits – always requires your review
- Highlights filled fields with visual indicators

## Installation

1. Clone or download this repository
2. Open Chrome → `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked** → select this repository folder
5. Click the AutoApply icon in your toolbar

## Quick Setup (3 steps)

1. **Choose Provider** – Select your preferred AI (Gemini, OpenAI, Claude, etc.)
2. **Enter API Key** – Paste your API key (get one from the provider's console)
3. **Paste Resume** – Paste your resume as text or markdown

## Usage

1. Navigate to any job application page
2. Open AutoApply (click the toolbar icon)
3. Click **Analyze Page** – scans the form and generates AI responses
4. Click **Auto-Fill Form** – fills all detected fields
5. **Review all fields** before submitting

## Architecture

```
AutoJobFormFiller/
  manifest.json      – Chrome MV3 configuration (10 AI provider permissions)
  popup.html/css/js  – Side panel UI with onboarding, settings, modals
  background.js      – Multi-provider AI router (Gemini, OpenAI, Anthropic, etc.)
  content.js         – Page analysis, field detection, form filling
  content.css        – Field highlight and review banner styles
  icons/             – Extension icons (16/48/128px)
  PRIVACY_POLICY.md  – Full privacy policy
```

## Privacy & Security

- **No data collected** – We don't collect, store, or transmit any data to our servers
- **Local storage only** – API keys and resume stored in Chrome's `chrome.storage.local`
- **Direct API calls** – Your browser communicates directly with the AI provider
- **No analytics or tracking** – Zero telemetry of any kind
- **Never auto-submits** – Forms are filled but never submitted automatically

See [PRIVACY_POLICY.md](PRIVACY_POLICY.md) for the full privacy policy.

## Chrome Web Store Description

> **AutoApply – AI Job Form Filler**
>
> Stop filling the same job application forms over and over. AutoApply uses AI to intelligently fill job application forms using your resume — saving hours on every application.
>
> ✅ Supports 10 AI providers: Google Gemini, OpenAI, Anthropic (Claude), xAI (Grok), Groq, Mistral, DeepSeek, Cohere, OpenRouter, and Together AI
> ✅ Works on any job site: Greenhouse, Lever, Workday, Ashby, BambooHR, Google Forms, and custom portals
> ✅ Smart field detection: handles dropdowns, radio buttons, checkboxes, iframes, and dynamic forms
> ✅ Privacy first: your data stays on your device. No tracking, no analytics, no server-side storage.
> ✅ Never auto-submits: always review before you submit
>
> Quick 3-step setup: choose your AI, enter your API key, paste your resume. Done.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot access this page" | You're on a chrome:// or extension page. Navigate to a regular web page. |
| "Lost connection to page" | Refresh the page and try again. |
| Fields not being filled | Some heavily custom UIs may need manual input. Check the console for errors. |
| API error | Verify your API key is valid and has credits/quota remaining. |
| Slow responses | Response time depends on the AI provider and model. Smaller models are faster. |

## FAQ

### Which AI providers are supported?

Gemini, OpenAI, Anthropic, xAI, Groq, Mistral, DeepSeek, Cohere, OpenRouter and Together AI.

### Where does my resume go?

It is stored in Chrome local storage and sent directly to the AI provider you select.

### Does it submit applications?

No. You review and submit every form.

## Author

Built by **[Rugved Rajesh Chandekar](https://rugved.me/)** ([@Rugvedrc](https://github.com/Rugvedrc)), AI/ML and backend engineer in Bengaluru, India.

[Website](https://rugved.me/) · [LinkedIn](https://linkedin.com/in/rugvedchandekar) · [Google Scholar](https://scholar.google.co.in/citations?user=ujRXbHoAAAAJ&hl=en) · [ORCID](https://orcid.org/0009-0009-4584-0541)
