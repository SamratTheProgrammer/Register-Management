// theme.js — shared dark/light mode toggle logic
(function () {
    const KEY = 'hackathon-theme';
    const html = document.documentElement;
    const toggle = document.getElementById('themeToggle');

    // Initialize: check localStorage first, then system preference
    function getInitialTheme() {
        const stored = localStorage.getItem(KEY);
        if (stored === 'dark' || stored === 'light') return stored;
        // Fall back to system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    function applyTheme(theme) {
        if (theme === 'dark') {
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
        }
        localStorage.setItem(KEY, theme);
    }

    // Apply on load
    applyTheme(getInitialTheme());

    // Toggle on click
    if (toggle) {
        toggle.addEventListener('click', () => {
            const current = html.classList.contains('dark') ? 'dark' : 'light';
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    // Listen for system theme changes (live update if user hasn't manually chosen)
    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            // Only auto-switch if user hasn't manually set a preference
            if (!localStorage.getItem(KEY)) {
                applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    }
})();
