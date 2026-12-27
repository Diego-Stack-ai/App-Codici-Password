import { applyGlobalTranslations } from '../translations.js';

let observer = null;

export function observeTranslatedSubtrees(root = document.body) {
    observer?.disconnect();
    if (!root || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver(records => {
        const pending = new Set();
        for (const { addedNodes } of records) {
            for (const node of addedNodes) {
                if (node instanceof Element && root.contains(node)) pending.add(node);
            }
        }
        for (const node of pending) {
            let parent = node.parentElement;
            while (parent && parent !== root && !pending.has(parent)) parent = parent.parentElement;
            if (!pending.has(parent) && root.contains(node)) applyGlobalTranslations(node);
        }
    });
    observer.observe(root, { childList: true, subtree: true });
}
