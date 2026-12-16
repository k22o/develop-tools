if (typeof TOOL === 'undefined') {
    TOOL = {}
}

TOOL.jwtDecoder = {

    // UNIX時刻として表示するクレーム
    TIME_CLAIMS: ['exp', 'iat', 'nbf', 'auth_time'],
    PART_CLASSES: ['part-header', 'part-payload', 'part-signature'],

    init: function() {
        this.inputText = document.getElementById('inputText');
        this.headerText = document.getElementById('headerText');
        this.payloadText = document.getElementById('payloadText');
        this.signatureText = document.getElementById('signatureText');
        this.tokenView = document.getElementById('tokenView');
        this.errorText = document.getElementById('errorText');
        this.warningText = document.getElementById('warningText');
        this.claimsTable = document.getElementById('claimsTable');

        this.inputText.addEventListener('input', () => this.decode());
    },

    // Base64URL文字列をUTF-8文字列にデコード
    base64UrlDecode: function(str) {
        if (!/^[A-Za-z0-9_-]*$/.test(str)) {
            throw new Error('Base64URLとして不正な文字が含まれています');
        }
        if (str.length % 4 === 1) {
            throw new Error('Base64URLとして長さが不正です');
        }
        const base64 = str.replace(/-/g, '+').replace(/_/g, '/')
            + '='.repeat((4 - str.length % 4) % 4);
        const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    },

    // JWTの1パートをJSONとしてデコード
    // 精度が落ちる大きな整数があれば hasUnsafeInteger を立てる
    decodePart: function(part, name) {
        try {
            return JSON.parse(this.base64UrlDecode(part), (key, value) => {
                if (Number.isInteger(value) && !Number.isSafeInteger(value)) {
                    this.hasUnsafeInteger = true;
                }
                return value;
            });
        } catch (error) {
            throw new Error(`${name}のデコードに失敗しました: ${error.message}`);
        }
    },

    decode: function() {
        const token = this.inputText.value.trim().replace(/^Bearer\s+/i, '').replace(/\s+/g, '');
        this.reset();
        if (!token) {
            return;
        }

        const parts = token.split('.');
        this.renderTokenView(parts);

        try {
            if (parts.length !== 3) {
                throw new Error(`JWTは「.」区切りの3パートで構成されます（現在: ${parts.length}パート）`);
            }
            const header = this.decodePart(parts[0], 'Header');
            this.headerText.value = JSON.stringify(header, null, 2);
            const payload = this.decodePart(parts[1], 'Payload');
            this.payloadText.value = JSON.stringify(payload, null, 2);
            this.signatureText.value = parts[2];
            this.renderTimeClaims(payload);
        } catch (error) {
            this.errorText.textContent = `エラー: ${error.message}`;
        }

        if (this.hasUnsafeInteger) {
            this.warningText.textContent = '注意: 2^53を超える整数が含まれるため、表示値は元の値と異なる可能性があります';
        }
    },

    // 入力トークンをパートごとに色分けして表示
    renderTokenView: function(parts) {
        parts.forEach((part, i) => {
            if (i > 0) {
                this.tokenView.append('.');
            }
            const span = document.createElement('span');
            span.className = this.PART_CLASSES[i] || 'part-extra';
            span.textContent = part;
            this.tokenView.appendChild(span);
        });
    },

    // exp/iat/nbfなどの日時クレームを読める形式で表示
    renderTimeClaims: function(payload) {
        if (typeof payload !== 'object' || payload === null) {
            return;
        }
        const tbody = this.claimsTable.querySelector('tbody');
        const now = Date.now() / 1000;

        this.TIME_CLAIMS
            .filter(key => typeof payload[key] === 'number')
            .forEach(key => {
                const value = payload[key];
                const date = new Date(value * 1000);
                let dateLabel = isNaN(date) ? '日時として範囲外の値です' : date.toLocaleString();
                if (key === 'exp' && value < now) {
                    dateLabel += '（期限切れ）';
                }
                if (key === 'nbf' && value > now) {
                    dateLabel += '（未発効）';
                }
                const row = tbody.insertRow();
                [key, String(value), dateLabel].forEach(text => {
                    row.insertCell().textContent = text;
                });
            });

        this.claimsTable.hidden = tbody.rows.length === 0;
    },

    reset: function() {
        this.headerText.value = '';
        this.payloadText.value = '';
        this.signatureText.value = '';
        this.tokenView.replaceChildren();
        this.errorText.textContent = '';
        this.warningText.textContent = '';
        this.hasUnsafeInteger = false;
        this.claimsTable.querySelector('tbody').replaceChildren();
        this.claimsTable.hidden = true;
    },

    clear: function() {
        this.inputText.value = '';
        this.reset();
    }
}

TOOL.jwtDecoder.init();
