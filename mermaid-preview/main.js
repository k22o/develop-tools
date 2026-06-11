if (typeof TOOL === 'undefined') {
    TOOL = {}
}

mermaid.initialize({
    startOnLoad: false,
    theme: 'default',
    securityLevel: 'loose',
});

TOOL.mermaidPreview = {
    _debounceTimer: null,
    _renderCount: 0,

    init: function() {
        const textarea = document.getElementById('inputText');
        textarea.addEventListener('input', () => {
            clearTimeout(this._debounceTimer);
            this._debounceTimer = setTimeout(() => this.render(), 600);
        });
    },

    render: async function() {
        const code = document.getElementById('inputText').value.trim();
        const previewArea = document.getElementById('previewArea');
        const errorArea = document.getElementById('errorArea');

        if (!code) {
            previewArea.innerHTML = '<p class="preview-placeholder">Mermaidコードを入力してください</p>';
            errorArea.style.display = 'none';
            return;
        }

        try {
            const id = `mermaid-graph-${++this._renderCount}`;
            const { svg } = await mermaid.render(id, code);
            previewArea.innerHTML = svg;
            errorArea.style.display = 'none';
        } catch (e) {
            previewArea.innerHTML = '<p class="preview-placeholder">エラーが発生しました</p>';
            errorArea.textContent = e.message || 'レンダリングエラー';
            errorArea.style.display = 'block';
        }
    },

    clear: function() {
        document.getElementById('inputText').value = '';
        document.getElementById('previewArea').innerHTML = '<p class="preview-placeholder">Mermaidコードを入力してください</p>';
        document.getElementById('errorArea').style.display = 'none';
    },

    copySvg: function() {
        const svg = document.querySelector('#previewArea svg');
        if (!svg) {
            TOOL.common.showErrorMessage('コピーするSVGがありません');
            return;
        }
        navigator.clipboard.writeText(svg.outerHTML);
        TOOL.common.showSuccessMessage('SVGをクリップボードにコピーしました！');
    },
};

document.addEventListener('DOMContentLoaded', () => TOOL.mermaidPreview.init());
