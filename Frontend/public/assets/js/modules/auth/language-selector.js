import {createElement, clearElement} from '../../dom-utils.js';

function closeLanguageSelector() {
    document.getElementById('lang-dropdown')?.classList.remove('show');
}

export function setupLanguageSelector(supportedLanguages, saveLanguage) {
    const btn = document.getElementById('lang-toggle-btn');
    const dropdown = document.getElementById('lang-dropdown');
    if (!btn || !dropdown) return;

    clearElement(dropdown);
    const currentLang = localStorage.getItem('app_language') || 'it';
    supportedLanguages.forEach(lang => {
        const opt = createElement('button', {
            className: 'lang-option',
            dataset: { code: lang.code },
            onclick: () => {
                const code = lang.code;
                saveLanguage(code);
                window.location.reload(); // Forza reload per coerenza globale
            }
        }, [
            createElement('span', { className: 'flag', textContent: lang.flag }),
            document.createTextNode(` ${lang.name}`)
        ]);

        if (lang.code === currentLang) opt.classList.add('active');

        dropdown.appendChild(opt);
    });

    btn.onclick = (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
    };

    document.addEventListener('click', closeLanguageSelector);
}
