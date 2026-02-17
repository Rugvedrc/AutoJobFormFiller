// ===== AutoApply Content Script =====
// Production-grade form detection with SPA support, iframe injection, and human-like filling

(function () {
    'use strict';

    if (window.__autoapplyInjected) return;
    window.__autoapplyInjected = true;

    // Detect if we're inside an iframe
    const isInIframe = (window !== window.top);

    // ===== Message Handler =====
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'ping') {
            sendResponse({ pong: true, isIframe: isInIframe, url: window.location.href });
            return;
        }

        if (message.action === 'analyzePage') {
            (async () => {
                try {
                    const data = await analyzePage();
                    sendResponse({ success: true, data, isIframe: isInIframe, frameUrl: window.location.href });
                } catch (err) {
                    sendResponse({ success: false, error: err.message, isIframe: isInIframe });
                }
            })();
            return true;
        }

        if (message.action === 'fillForm') {
            (async () => {
                try {
                    const result = await fillForm(message.fillData);
                    sendResponse(result);
                } catch (err) {
                    sendResponse({ success: false, error: err.message });
                }
            })();
            return true;
        }

        return true;
    });

    // ===== Analyze Page =====
    async function analyzePage() {
        // Step 1: Wait for SPA content to render
        await waitForSPAContent();

        // Step 2: Expand dynamic fields
        await expandDynamicFields();

        // Step 3: Extra wait for dynamic content
        await sleep(800);

        // Step 4: Detect fields with retry logic
        let fields = detectFormFields();

        // Step 5: If zero fields, retry with longer waits (SPA edge case)
        if (fields.length === 0) {
            for (let attempt = 1; attempt <= 4; attempt++) {
                const delay = attempt * 1500; // 1.5s, 3s, 4.5s, 6s
                await sleep(delay);
                // Try to click any "load more" or "show form" buttons
                await tryRevealHiddenForms();
                await sleep(500);
                fields = detectFormFields();
                if (fields.length > 0) break;
            }
        }

        const textSnippets = extractTextSnippets();
        const metaDescription = document.querySelector('meta[name="description"]')?.content || '';
        const jobDescription = extractJobDescription();

        return {
            url: window.location.href,
            title: document.title,
            textSnippets,
            metaDescription,
            jobDescription,
            fields,
            isIframe: isInIframe
        };
    }

    function sleep(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    // ===== Wait for SPA Content =====
    function waitForSPAContent() {
        return new Promise((resolve) => {
            // Quick check: if form fields already exist
            const quickFields = document.querySelectorAll(
                'input:not([type="hidden"]), textarea, select, [contenteditable="true"], ' +
                '[role="textbox"], [role="combobox"], [role="listbox"]'
            );
            const visibleFields = Array.from(quickFields).filter(el => isVisible(el));
            if (visibleFields.length > 0) {
                resolve();
                return;
            }

            // Watch for DOM mutations that add form fields
            let resolved = false;
            const observer = new MutationObserver((mutations) => {
                if (resolved) return;
                for (const mutation of mutations) {
                    for (const node of mutation.addedNodes) {
                        if (node.nodeType !== 1) continue;
                        const hasForm = node.querySelector?.(
                            'input:not([type="hidden"]), textarea, select, [contenteditable="true"], ' +
                            '[role="textbox"], [role="combobox"]'
                        );
                        const isForm = node.matches?.(
                            'input:not([type="hidden"]), textarea, select, [contenteditable="true"], ' +
                            '[role="textbox"], [role="combobox"]'
                        );
                        if (hasForm || isForm) {
                            resolved = true;
                            observer.disconnect();
                            setTimeout(resolve, 1000);
                            return;
                        }
                    }
                }
            });

            observer.observe(document.body || document.documentElement, {
                childList: true,
                subtree: true
            });

            // Timeout: 8 seconds max for SPAs
            setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    observer.disconnect();
                    resolve();
                }
            }, 8000);
        });
    }

    // ===== Try to Reveal Hidden Forms =====
    // Some sites have "Apply Now", "Start Application", "Continue" buttons that reveal forms
    async function tryRevealHiddenForms() {
        const revealPatterns = [
            /apply\s*(now|here)?/i,
            /start\s*application/i,
            /begin\s*application/i,
            /fill\s*(out|in)?\s*(form|application)/i,
            /continue/i,
            /^next$/i,
            /get\s*started/i,
            /submit\s*application/i
        ];

        const buttons = document.querySelectorAll('button, a, [role="button"], input[type="button"], input[type="submit"]');
        for (const btn of buttons) {
            if (!isVisible(btn)) continue;
            const text = (btn.textContent || btn.value || '').trim();
            if (revealPatterns.some(p => p.test(text))) {
                // Only click if it doesn't look like a final submit
                if (!/submit\s*(application|form|resume)/i.test(text)) {
                    try {
                        btn.click();
                        await sleep(1000);
                        return;
                    } catch (e) { }
                }
            }
        }
    }

    // ===== Expand Dynamic Fields =====
    async function expandDynamicFields() {
        const addButtonPatterns = [
            /^add\s/i, /^\+\s/i, /^add$/i, /^\+$/i,
            /add\s*(another|more|new|email|phone|link|url|address|field|entry)/i,
            /add\s*(work|education|school|skill|language|certification|reference)/i,
            /\+\s*(add|new|another)/i
        ];

        const clickables = document.querySelectorAll(
            'button, a, [role="button"], [class*="add"], [class*="Add"], ' +
            '[data-action*="add"], [aria-label*="add" i], [aria-label*="Add"]'
        );

        let clicked = 0;
        const maxClicks = 5;

        for (const el of clickables) {
            if (clicked >= maxClicks) break;
            if (!isVisible(el)) continue;

            const text = (el.textContent || '').trim();
            const ariaLabel = el.getAttribute('aria-label') || '';
            const title = el.title || '';
            const combinedText = `${text} ${ariaLabel} ${title}`.trim();

            const isAddButton = addButtonPatterns.some(p => p.test(combinedText));
            const isPlusButton = text === '+' || text === '＋';

            if (isAddButton || isPlusButton) {
                const nearForm = el.closest('form, [class*="form"], [class*="Form"], [class*="application"], [role="form"]');
                const isInsideFormArea = nearForm || isNearFormFields(el);

                if (isInsideFormArea) {
                    try { el.click(); clicked++; await sleep(400); } catch (e) { }
                }
            }
        }

        if (clicked > 0) await sleep(500);
    }

    function isNearFormFields(el) {
        let parent = el.parentElement;
        for (let i = 0; i < 5 && parent; i++) {
            if (parent.querySelectorAll('input, textarea, select').length > 0) return true;
            parent = parent.parentElement;
        }
        return false;
    }

    // ===== Detect Form Fields =====
    function detectFormFields() {
        const fields = [];
        const processedElements = new Set();
        const processedRadioGroups = new Set();
        let fieldIndex = 0;

        // Very comprehensive selector
        const selectors = [
            'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="image"]):not([type="reset"]):not([type="password"])',
            'textarea',
            'select',
            '[contenteditable="true"]',
            '[role="textbox"]',
            '[role="listbox"]',
            '[role="combobox"]',
            '[role="spinbutton"]',
            // Angular Material
            'mat-select', 'mat-input',
            // Custom form elements with data attributes
            '[ng-reflect-name]', '[formcontrolname]', '[ng-model]',
            '[data-field]', '[data-name]', '[data-qa]', '[data-testid]',
            // Rich text editors
            '[class*="ql-editor"]', '[class*="ProseMirror"]', '[class*="tox-edit-area"]',
            '[class*="DraftEditor"]',
            // Custom select triggers (common in ATS systems)
            '[class*="select-trigger"]', '[class*="dropdown-toggle"]',
            '[class*="select__control"]', '[class*="css-"][class*="-control"]',
            // MyNextHire / modern ATS specific
            '[class*="form-control"]', '[class*="form-input"]',
            '[class*="input-field"]', '[class*="text-field"]',
            '[class*="form_control"]', '[class*="form_input"]',
            // File inputs (detect but don't fill)
            'input[type="file"]'
        ].join(', ');

        const formElements = document.querySelectorAll(selectors);

        formElements.forEach((el) => {
            if (processedElements.has(el)) return;
            if (!isVisible(el)) return;

            const type = el.type?.toLowerCase() || el.getAttribute('role') || el.tagName.toLowerCase();

            // Skip if it's an inner element of a rich text editor we already found
            if (el.closest('.ql-editor, .ProseMirror, [class*="DraftEditor"]') && !el.classList.contains('ql-editor') && !el.classList.contains('ProseMirror')) return;

            // Group radio buttons
            if (type === 'radio') {
                const groupName = el.name;
                if (!groupName || processedRadioGroups.has(groupName)) return;
                processedRadioGroups.add(groupName);
            }

            processedElements.add(el);

            const field = extractFieldInfo(el, fieldIndex);
            if (field) {
                fields.push(field);
                fieldIndex++;
            }
        });

        // Also scan shadow DOMs
        const shadowFields = scanShadowDOMs(document.body || document.documentElement, processedElements, processedRadioGroups);
        shadowFields.forEach(f => { f.index = fieldIndex++; fields.push(f); });

        return fields;
    }

    // ===== Scan Shadow DOMs =====
    function scanShadowDOMs(root, processedElements, processedRadioGroups) {
        const fields = [];
        if (!root) return fields;
        try {
            const allElements = root.querySelectorAll('*');
            for (const el of allElements) {
                if (el.shadowRoot) {
                    const shadowInputs = el.shadowRoot.querySelectorAll('input, textarea, select, [contenteditable="true"]');
                    shadowInputs.forEach(inp => {
                        if (processedElements.has(inp) || !isVisible(inp)) return;
                        processedElements.add(inp);
                        const field = extractFieldInfo(inp, 0);
                        if (field) { field.inShadowDOM = true; fields.push(field); }
                    });
                }
            }
        } catch (e) { }
        return fields;
    }

    // ===== Visibility Check =====
    function isVisible(el) {
        if (!el) return false;
        try {
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') return false;
            if (parseFloat(style.opacity) < 0.1) return false;
        } catch (e) { return false; }
        try {
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
        } catch (e) { return false; }
    }

    // ===== Extract Field Information =====
    function extractFieldInfo(el, index) {
        const tagName = el.tagName.toLowerCase();
        const type = el.type?.toLowerCase() || el.getAttribute('role') || tagName;
        const isFileInput = type === 'file';

        const label = findLabel(el);
        const placeholder = el.placeholder || el.getAttribute('data-placeholder') || el.getAttribute('aria-placeholder') || '';
        const name = el.name || el.getAttribute('formcontrolname') || el.getAttribute('ng-reflect-name') || el.getAttribute('data-name') || el.getAttribute('data-field') || '';
        const id = el.id || el.getAttribute('data-testid') || el.getAttribute('data-qa') || '';
        const required = el.required || el.getAttribute('aria-required') === 'true' || el.closest('[class*="required"]') !== null;
        const currentValue = el.value || el.textContent?.trim() || '';
        const charLimit = detectCharacterLimit(el);
        const helperText = findHelperText(el);

        const field = {
            index, tagName, type, label, placeholder, name, id,
            maxLength: charLimit.maxLength,
            required, currentValue, helperText,
            charLimitDisplay: charLimit.displayText,
            options: null, optionValues: null,
            isCheckboxGroup: false,
            isFileInput,
            selector: generateSelector(el)
        };

        // Select dropdowns
        if (tagName === 'select') {
            const opts = Array.from(el.options).filter(o => o.value && o.value !== '' && !o.disabled);
            field.options = opts.map(o => o.textContent.trim() || o.value);
            field.optionValues = opts.map(o => ({ text: o.textContent.trim(), value: o.value }));
        }

        // Custom dropdowns
        if (type === 'listbox' || type === 'combobox' || tagName === 'mat-select') {
            const listOpts = el.querySelectorAll('[role="option"], mat-option, option');
            if (listOpts.length) {
                field.options = Array.from(listOpts).map(o => o.textContent.trim());
                field.optionValues = Array.from(listOpts).map(o => ({
                    text: o.textContent.trim(),
                    value: o.getAttribute('data-value') || o.getAttribute('value') || o.textContent.trim(),
                    selector: generateSelector(o)
                }));
            } else {
                field.needsClickToDiscover = true;
            }
        }

        // Radio groups
        if (type === 'radio' && (name || el.name)) {
            const radioName = name || el.name;
            const root = el.getRootNode();
            try {
                const group = root.querySelectorAll(`input[name="${CSS.escape(radioName)}"]`);
                field.options = Array.from(group).map(r => findLabel(r) || r.value);
                field.optionValues = Array.from(group).map(r => ({
                    text: findLabel(r) || r.value, value: r.value, selector: generateSelector(r)
                }));
            } catch (e) { }
        }

        // Checkboxes
        if (type === 'checkbox') {
            const checkLabel = findLabel(el) || el.value || 'checked';
            field.options = [checkLabel];
            const checkName = name || el.name;
            if (checkName) {
                try {
                    const root = el.getRootNode();
                    const group = root.querySelectorAll(`input[name="${CSS.escape(checkName)}"][type="checkbox"]`);
                    if (group.length > 1) {
                        field.isCheckboxGroup = true;
                        field.options = Array.from(group).map(c => findLabel(c) || c.value);
                        field.optionValues = Array.from(group).map(c => ({
                            text: findLabel(c) || c.value, value: c.value, selector: generateSelector(c)
                        }));
                    }
                } catch (e) { }
            }
        }

        return field;
    }

    // ===== Detect Character Limit =====
    function detectCharacterLimit(el) {
        let maxLength = null;
        let displayText = null;

        if (el.maxLength > 0 && el.maxLength < 1000000) maxLength = el.maxLength;
        const attr = el.getAttribute('maxlength') || el.getAttribute('data-maxlength') || el.getAttribute('data-max-length') || el.getAttribute('data-max');
        if (attr && parseInt(attr) > 0) maxLength = parseInt(attr);

        const container = el.closest('.field, .form-group, .form-field, .input-wrapper, [class*="field"], [class*="Field"], [class*="group"], [class*="Group"]') || el.parentElement;
        if (container) {
            const nearbyEls = container.querySelectorAll('span, div, p, small, [class*="count"], [class*="limit"], [class*="char"], [class*="remaining"], [class*="helper"], [class*="max"]');
            for (const textEl of nearbyEls) {
                const t = textEl.textContent.trim();
                let m = t.match(/\d+\s*\/\s*(\d+)/);
                if (m) { maxLength = parseInt(m[1]); displayText = t; break; }
                m = t.match(/(?:max(?:imum)?\.?\s*:?\s*)?(\d+)\s*(?:characters?|chars?)/i);
                if (m) { maxLength = parseInt(m[1]); displayText = t; break; }
                m = t.match(/(?:character\s*)?limit\s*:?\s*(\d+)/i);
                if (m) { maxLength = parseInt(m[1]); displayText = t; break; }
                m = t.match(/remaining\s*:?\s*(\d+)/i);
                if (m) { maxLength = parseInt(m[1]) + (el.value?.length || 0); displayText = t; break; }
            }
        }

        return { maxLength, displayText };
    }

    // ===== Find Helper Text =====
    function findHelperText(el) {
        const hints = [];
        const describedBy = el.getAttribute('aria-describedby');
        if (describedBy) {
            for (const hid of describedBy.split(' ')) {
                const h = document.getElementById(hid);
                if (h) {
                    const t = h.textContent.trim();
                    if (t && t.length < 500 && !t.match(/^\d+\s*\/\s*\d+$/)) hints.push(t);
                }
            }
        }
        const container = el.closest('.field, .form-group, .form-field, [class*="field"], [class*="Field"]') || el.parentElement;
        if (container) {
            const helperEls = container.querySelectorAll('.helper-text, .hint, .help-text, .field-hint, .description, .help-block, .form-text, small, [class*="helper"], [class*="hint"], [class*="description"]');
            for (const h of helperEls) {
                const t = h.textContent.trim();
                if (t && t.length < 500 && t.length > 3 && !t.match(/^\d+\s*\/\s*\d+$/) && !hints.includes(t)) hints.push(t);
            }
        }
        return hints.length ? hints.join(' | ') : null;
    }

    // ===== Find Label (deep traversal) =====
    function findLabel(el) {
        // 1. label[for]
        if (el.id) {
            try {
                const lb = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
                if (lb) return clean(lb.textContent);
            } catch (e) { }
        }

        // 2. Parent label
        const pl = el.closest('label');
        if (pl) {
            const clone = pl.cloneNode(true);
            clone.querySelectorAll('input, textarea, select').forEach(x => x.remove());
            const t = clone.textContent.trim();
            if (t) return clean(t);
        }

        // 3. aria-label
        const al = el.getAttribute('aria-label');
        if (al) return clean(al);

        // 4. aria-labelledby
        const alb = el.getAttribute('aria-labelledby');
        if (alb) {
            const texts = alb.split(' ').map(id => document.getElementById(id)?.textContent?.trim()).filter(Boolean);
            if (texts.length) return clean(texts.join(' '));
        }

        // 5. Previous sibling
        const prev = el.previousElementSibling;
        if (prev && ['LABEL', 'SPAN', 'P', 'DIV', 'H3', 'H4', 'H5', 'LEGEND'].includes(prev.tagName)) {
            const t = prev.textContent.trim();
            if (t.length > 0 && t.length < 200) return clean(t);
        }

        // 6. Walk up DOM tree (up to 6 levels) looking for labels
        let current = el.parentElement;
        for (let depth = 0; depth < 6 && current; depth++) {
            // Check previous sibling of parent
            const pp = current.previousElementSibling;
            if (pp) {
                const t = pp.textContent.trim();
                if (t.length > 0 && t.length < 150 && !t.includes('\n')) return clean(t);
            }

            // Check for label-like children in parent (but not the input itself)
            const ll = current.querySelector('label, .label, [class*="label"], [class*="Label"], legend, [class*="title"]');
            if (ll && ll !== el && !ll.contains(el)) {
                const t = ll.textContent.trim();
                if (t.length > 0 && t.length < 200) return clean(t);
            }

            current = current.parentElement;
        }

        // 7. Fieldset legend
        const fs = el.closest('fieldset');
        if (fs) {
            const leg = fs.querySelector('legend');
            if (leg) return clean(leg.textContent);
        }

        // 8. Angular/custom attributes
        const formControlName = el.getAttribute('formcontrolname') || el.getAttribute('ng-reflect-name');
        if (formControlName) return humanize(formControlName);

        // 9. data attributes
        const dataField = el.getAttribute('data-field') || el.getAttribute('data-name') || el.getAttribute('data-label');
        if (dataField) return humanize(dataField);

        // 10. title, placeholder, name
        if (el.title) return clean(el.title);
        if (el.placeholder) return clean(el.placeholder);
        if (el.name) return humanize(el.name);

        return '';
    }

    function clean(text) {
        return text.replace(/\s+/g, ' ').replace(/[*]/g, '').replace(/\(required\)/gi, '').replace(/\(optional\)/gi, '').trim().substring(0, 300);
    }

    function humanize(str) {
        return str.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ').replace(/\s+/g, ' ').trim()
            .toLowerCase().replace(/^./, s => s.toUpperCase());
    }

    // ===== Generate Selector =====
    function generateSelector(el) {
        if (el.id) return `#${CSS.escape(el.id)}`;

        if (el.name && el.tagName) {
            const tag = el.tagName.toLowerCase();
            const tp = el.type ? `[type="${el.type}"]` : '';
            const sel = `${tag}${tp}[name="${CSS.escape(el.name)}"]`;
            try { if (document.querySelectorAll(sel).length === 1) return sel; } catch (e) { }
        }

        const testId = el.getAttribute('data-testid');
        if (testId) {
            const sel = `[data-testid="${CSS.escape(testId)}"]`;
            try { if (document.querySelectorAll(sel).length === 1) return sel; } catch (e) { }
        }

        const fcn = el.getAttribute('formcontrolname');
        if (fcn) {
            const sel = `[formcontrolname="${CSS.escape(fcn)}"]`;
            try { if (document.querySelectorAll(sel).length === 1) return sel; } catch (e) { }
        }

        // Path-based selector
        const path = [];
        let cur = el;
        while (cur && cur !== document.body && cur !== document.documentElement) {
            let s = cur.tagName.toLowerCase();
            if (cur.id) { path.unshift(`#${CSS.escape(cur.id)}`); break; }
            const parent = cur.parentElement;
            if (parent) {
                const sibs = Array.from(parent.children).filter(c => c.tagName === cur.tagName);
                if (sibs.length > 1) s += `:nth-of-type(${sibs.indexOf(cur) + 1})`;
            }
            path.unshift(s);
            cur = cur.parentElement;
        }
        return path.join(' > ');
    }

    // ===== Extract Text Snippets =====
    function extractTextSnippets() {
        const snippets = [];
        const seen = new Set();

        const add = (text) => {
            const t = text?.trim();
            if (t && t.length > 2 && t.length < 400 && !seen.has(t)) {
                seen.add(t);
                snippets.push(t);
            }
        };

        document.querySelectorAll('h1, h2, h3, h4').forEach(h => add(h.textContent));
        document.querySelectorAll('[class*="title"], [class*="Title"], [class*="job"], [class*="Job"], [class*="position"], [class*="Position"]').forEach(el => add(el.textContent));
        document.querySelectorAll('[class*="company"], [class*="Company"], [class*="org"], [class*="brand"], [class*="employer"]').forEach(el => add(el.textContent));

        const ogSite = document.querySelector('meta[property="og:site_name"]')?.content;
        const ogTitle = document.querySelector('meta[property="og:title"]')?.content;
        if (ogSite) add('Site: ' + ogSite);
        if (ogTitle) add('Page: ' + ogTitle);

        return snippets.slice(0, 20);
    }

    // ===== Extract Job Description =====
    function extractJobDescription() {
        const selectors = [
            '[class*="description"]', '[class*="Description"]',
            '[class*="job-detail"]', '[class*="jobDetail"]',
            '[class*="posting"]', '[class*="Posting"]',
            '[class*="requirement"]', '[class*="Requirement"]',
            '[class*="qualification"]', '[class*="Qualification"]',
            '[class*="responsibilit"]', '[class*="Responsibilit"]',
            'article', '.content', 'main'
        ];

        let jd = '';
        for (const sel of selectors) {
            document.querySelectorAll(sel).forEach(el => {
                const t = el.innerText?.trim() || '';
                if (t.length > 50 && t.length < 8000) jd += t.substring(0, 2500) + '\n';
            });
            if (jd.length > 600) break;
        }

        return jd.substring(0, 3000) || null;
    }

    // ===== Fill Form (Human-like, staggered) =====
    async function fillForm(fillData) {
        if (!fillData?.fills) return { success: false, error: 'No fill data received' };

        const fields = detectFormFields();
        let filledCount = 0;
        const totalCount = fillData.fills.length;

        for (const fill of fillData.fills) {
            try {
                const idx = fill.fieldIndex;
                if (idx < 0 || idx >= fields.length) continue;

                const field = fields[idx];
                if (field.isFileInput) continue;

                const el = findElementBySelector(field);
                if (!el) continue;

                const val = fill.value;
                if (val === null || val === undefined || val === '') continue;

                // Scroll into view
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                await sleep(200 + Math.random() * 200);

                // Click to focus
                try { el.click(); } catch (e) { }
                try { el.focus(); } catch (e) { }
                await sleep(100);

                if (await setFieldValue(el, field, val)) {
                    filledCount++;
                    highlightField(el);
                }

                // Human-like delay (400-900ms between fields)
                await sleep(400 + Math.random() * 500);

            } catch (err) {
                console.warn('AutoApply fill error:', err);
            }
        }

        showReviewBanner(filledCount, totalCount);
        return { success: true, filledCount, totalCount };
    }

    // ===== Find Element by Selector (with multiple fallbacks) =====
    function findElementBySelector(field) {
        // Try stored selector
        try {
            const el = document.querySelector(field.selector);
            if (el && isVisible(el)) return el;
        } catch (e) { }

        // Fallback: by ID
        if (field.id) {
            try {
                const el = document.getElementById(field.id) || document.querySelector(`[data-testid="${CSS.escape(field.id)}"]`);
                if (el && isVisible(el)) return el;
            } catch (e) { }
        }

        // Fallback: by name
        if (field.name) {
            try {
                const el = document.querySelector(`[name="${CSS.escape(field.name)}"]`) ||
                    document.querySelector(`[formcontrolname="${CSS.escape(field.name)}"]`);
                if (el && isVisible(el)) return el;
            } catch (e) { }
        }

        // Fallback: by label text
        if (field.label) {
            try {
                const inputs = document.querySelectorAll('input, textarea, select');
                for (const inp of inputs) {
                    if (findLabel(inp) === field.label && isVisible(inp)) return inp;
                }
            } catch (e) { }
        }

        return null;
    }

    // ===== Set Field Value =====
    async function setFieldValue(el, field, value) {
        const tag = el.tagName.toLowerCase();
        const type = field.type;

        if (tag === 'select') return setSelect(el, field, value);
        if (type === 'listbox' || type === 'combobox' || tag === 'mat-select') return await setCustomDropdown(el, field, value);
        if (type === 'radio') return setRadio(field, value);
        if (type === 'checkbox') return setCheckbox(el, field, value);

        if (el.getAttribute('contenteditable') === 'true' || type === 'textbox') {
            el.innerHTML = '';
            const text = String(value);
            if (text.length <= 50) {
                for (const char of text) {
                    el.textContent += char;
                    triggerEvents(el);
                    await sleep(20 + Math.random() * 30);
                }
            } else {
                el.textContent = text;
                triggerEvents(el);
            }
            return true;
        }

        // Text / textarea / number / email / tel / url / date
        let finalValue = String(value);
        if (field.maxLength && field.maxLength > 0 && finalValue.length > field.maxLength) {
            const cut = finalValue.substring(0, field.maxLength);
            const lastSp = cut.lastIndexOf(' ');
            finalValue = lastSp > field.maxLength * 0.65 ? cut.substring(0, lastSp) : cut;
        }

        const inputSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        const textareaSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;

        // Character-by-character for short fields
        if (finalValue.length <= 50) {
            // Clear
            if (tag === 'textarea' && textareaSetter) textareaSetter.call(el, '');
            else if (inputSetter) inputSetter.call(el, '');
            triggerEvents(el);

            for (let i = 0; i < finalValue.length; i++) {
                const partial = finalValue.substring(0, i + 1);
                if (tag === 'textarea' && textareaSetter) textareaSetter.call(el, partial);
                else if (inputSetter) inputSetter.call(el, partial);
                else el.value = partial;

                const char = finalValue[i];
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: char }));
                el.dispatchEvent(new KeyboardEvent('keypress', { bubbles: true, key: char }));
                el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: char }));
                await sleep(20 + Math.random() * 30);
            }
            el.dispatchEvent(new Event('change', { bubbles: true }));
            el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
            el.dispatchEvent(new Event('blur', { bubbles: true }));
        } else {
            if (tag === 'textarea' && textareaSetter) textareaSetter.call(el, finalValue);
            else if (inputSetter) inputSetter.call(el, finalValue);
            else el.value = finalValue;
            triggerEvents(el);
        }

        return true;
    }

    // ===== Set Select =====
    function setSelect(el, field, value) {
        const opts = field.optionValues || [];
        const v = String(value).toLowerCase().trim();

        let match = opts.find(o => o.text.toLowerCase().trim() === v)
            || opts.find(o => o.value.toLowerCase().trim() === v)
            || opts.find(o => v.startsWith(o.text.toLowerCase().trim()) || o.text.toLowerCase().trim().startsWith(v))
            || opts.find(o => o.text.toLowerCase().includes(v) || v.includes(o.text.toLowerCase().trim()));

        if (!match) {
            const words = v.split(/\s+/);
            let best = null, bestScore = 0;
            for (const o of opts) {
                const oWords = o.text.toLowerCase().split(/\s+/);
                const score = words.filter(w => oWords.some(ow => ow.includes(w) || w.includes(ow))).length;
                if (score > bestScore) { bestScore = score; best = o; }
            }
            if (bestScore > 0) match = best;
        }

        if (match) {
            const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
            if (setter) setter.call(el, match.value);
            else el.value = match.value;
            triggerEvents(el);
            return true;
        }
        return false;
    }

    // ===== Set Custom Dropdown =====
    async function setCustomDropdown(el, field, value) {
        const opts = field.optionValues || [];
        const v = String(value).toLowerCase().trim();

        if (opts.length === 0 || field.needsClickToDiscover) {
            try {
                el.click();
                await sleep(600);
                // Search for options that appeared anywhere in the DOM
                const optionSelectors = '[role="option"], li[class*="option"], [class*="dropdown-item"], mat-option, [class*="select-option"], [class*="menu-item"], [class*="list-item"]';
                const discoveredOpts = document.querySelectorAll(optionSelectors);
                const match = Array.from(discoveredOpts).find(o => {
                    const t = o.textContent.trim().toLowerCase();
                    return t === v || t.includes(v) || v.includes(t);
                });
                if (match) { match.click(); await sleep(200); return true; }
                document.body.click();
            } catch (e) { }
            return false;
        }

        const match = opts.find(o => o.text.toLowerCase().trim() === v)
            || opts.find(o => o.text.toLowerCase().includes(v) || v.includes(o.text.toLowerCase()));
        if (match?.selector) {
            try { el.click(); await sleep(400); } catch (e) { }
            const optEl = document.querySelector(match.selector);
            if (optEl) { optEl.click(); await sleep(200); return true; }
        }
        return false;
    }

    // ===== Set Radio =====
    function setRadio(field, value) {
        const opts = field.optionValues || [];
        const v = String(value).toLowerCase().trim();
        const match = opts.find(o => o.text.toLowerCase().trim() === v)
            || opts.find(o => o.value.toLowerCase().trim() === v)
            || opts.find(o => o.text.toLowerCase().includes(v) || v.includes(o.text.toLowerCase().trim()));
        if (match) {
            const radio = document.querySelector(match.selector);
            if (radio) { radio.checked = true; radio.click(); triggerEvents(radio); return true; }
        }
        return false;
    }

    // ===== Set Checkbox =====
    function setCheckbox(el, field, value) {
        if (field.isCheckboxGroup && Array.isArray(value)) {
            let checked = 0;
            const opts = field.optionValues || [];
            for (const v of value) {
                const vl = String(v).toLowerCase().trim();
                const match = opts.find(o =>
                    o.text.toLowerCase().trim() === vl || o.value.toLowerCase().trim() === vl || o.text.toLowerCase().includes(vl)
                );
                if (match) {
                    const cb = document.querySelector(match.selector);
                    if (cb && !cb.checked) { cb.checked = true; cb.click(); triggerEvents(cb); checked++; }
                }
            }
            return checked > 0;
        }

        const shouldCheck = [true, 'true', 'checked', 'yes', 'Yes', 'on', 'TRUE', 'YES'].includes(value)
            || String(value).toLowerCase() === 'true' || String(value).toLowerCase() === 'yes';

        if (el.checked !== shouldCheck) { el.checked = shouldCheck; el.click(); triggerEvents(el); }
        return true;
    }

    // ===== Trigger Events =====
    function triggerEvents(el) {
        el.dispatchEvent(new Event('focus', { bubbles: true }));
        el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'a' }));
        el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'a' }));
        el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
    }

    // ===== Highlight =====
    function highlightField(el) {
        el.classList.add('autoapply-filled');
        el.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
        el.style.boxShadow = '0 0 0 2px rgba(108,99,255,0.4), 0 0 12px rgba(108,99,255,0.15)';
        el.style.borderColor = '#6C63FF';
        setTimeout(() => {
            el.style.boxShadow = '0 0 0 1px rgba(34,197,94,0.3)';
            el.style.borderColor = '#22c55e';
        }, 2000);
    }

    // ===== Review Banner =====
    function showReviewBanner(filled, total) {
        const old = document.getElementById('autoapply-notification');
        if (old) old.remove();

        const div = document.createElement('div');
        div.id = 'autoapply-notification';
        div.innerHTML = `
      <div class="autoapply-notif-content">
        <div class="autoapply-notif-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div class="autoapply-notif-text">
          <strong>⚠️ VERIFY BEFORE SUBMITTING</strong>
          <p class="autoapply-notif-warning">AI can make mistakes. Review every field carefully before submitting.</p>
          <p class="autoapply-notif-stats">${filled} of ${total} fields auto-filled. Green-bordered fields were filled by AI.</p>
        </div>
        <button class="autoapply-notif-close" id="autoapply-notif-close">&#10005;</button>
      </div>`;

        document.body.appendChild(div);
        requestAnimationFrame(() => div.classList.add('autoapply-notif-show'));

        document.getElementById('autoapply-notif-close').addEventListener('click', () => {
            div.classList.remove('autoapply-notif-show');
            setTimeout(() => div.remove(), 300);
        });

        setTimeout(() => {
            if (document.getElementById('autoapply-notification')) {
                div.classList.remove('autoapply-notif-show');
                setTimeout(() => div.remove(), 300);
            }
        }, 30000);
    }
})();
