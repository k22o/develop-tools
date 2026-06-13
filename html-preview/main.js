if (typeof TOOL === 'undefined') {
    TOOL = {}
}

TOOL.htmlPreview = {
    _debounceTimer: null,

    init: function() {
        const textarea = document.getElementById('inputText');
        textarea.addEventListener('input', () => {
            clearTimeout(this._debounceTimer);
            this._debounceTimer = setTimeout(() => this.render(), 400);
        });
    },

    render: function() {
        const html = document.getElementById('inputText').value;
        const frame = document.getElementById('previewFrame');
        const placeholder = document.getElementById('placeholderArea');

        if (!html.trim()) {
            frame.srcdoc = '';
            placeholder.classList.remove('hidden');
            return;
        }

        placeholder.classList.add('hidden');
        frame.srcdoc = html;
    },

    clear: function() {
        document.getElementById('inputText').value = '';
        document.getElementById('previewFrame').srcdoc = '';
        document.getElementById('placeholderArea').classList.remove('hidden');
    },

    copyHtml: function() {
        const html = document.getElementById('inputText').value;
        if (!html.trim()) {
            TOOL.common.showErrorMessage('コピーするHTMLがありません');
            return;
        }
        navigator.clipboard.writeText(html);
        TOOL.common.showSuccessMessage('HTMLをクリップボードにコピーしました！');
    },
};

document.addEventListener('DOMContentLoaded', () => TOOL.htmlPreview.init());
