# Privacy Policy – AutoApply Extension

**Last updated:** February 2026

## Data We Collect

**None.** AutoApply does not collect, transmit, or store any personal data on external servers.

## Local Storage Only

Your API key, resume text, and AI provider preferences are stored **locally on your device** using Chrome's built-in `chrome.storage.local`. This data never leaves your browser except when sent to your chosen AI provider for form analysis (see below).

## AI Provider Communication

When you click "Analyze Page", your resume text and the page's form field data are sent **directly** to your selected AI provider (e.g., Google Gemini, OpenAI, Anthropic, xAI, Groq, Mistral, DeepSeek, or Cohere) to generate form-filling answers.

- Communication is **direct** between your browser and the provider's API
- **No intermediary servers** are involved
- We do not proxy, log, or intercept any data
- Each provider has their own privacy policy governing how they handle API requests

## No Tracking

AutoApply contains **no analytics, telemetry, cookies, or tracking** of any kind. We do not use Google Analytics, Mixpanel, Sentry, or any other data collection service.

## No Third-Party Sharing

Your data is **never shared with, sold to, or accessed by any third party**. The only external communication is with your chosen AI provider's API, initiated exclusively by your action.

## Permissions Explained

| Permission | Why We Need It |
|---|---|
| `activeTab` | To read form fields on the current job application page |
| `storage` | To save your settings (API key, resume, provider choice) locally |
| `scripting` | To inject the form-detection script into job application pages |
| `sidePanel` | To display the extension UI as a side panel |
| `host_permissions` | To communicate with AI provider APIs and inject scripts on job pages |

## Data Deletion

Uninstalling the extension or clearing Chrome's storage immediately and permanently removes all stored data. You can also clear individual settings from the extension's Settings panel.

## Form Submission

AutoApply **never automatically submits** any form. It only fills in fields. You always retain full control to review, edit, and submit.

## Children's Privacy

AutoApply is not directed at children under 13 and does not knowingly collect data from children.

## Changes to This Policy

We may update this policy from time to time. Changes will be reflected in the "Last updated" date above.

## Contact

For questions about this privacy policy, please open an issue on our GitHub repository.
