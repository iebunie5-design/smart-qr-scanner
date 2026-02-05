/**
 * History Page - 스캔 이력 관리
 */
class HistoryManager {
    constructor() {
        this.historyList = document.getElementById('history-list');
        this.emptyState = document.getElementById('empty-state');
        this.searchInput = document.getElementById('search-input');
        this.clearAllBtn = document.getElementById('clear-all-btn');

        // 모달
        this.detailModal = document.getElementById('detail-modal');
        this.confirmModal = document.getElementById('confirm-modal');

        this.currentItem = null;
        this.init();
    }

    init() {
        this.loadTheme();
        this.loadHistory();
        this.setupEventListeners();
    }

    loadTheme() {
        const theme = localStorage.getItem('qr-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', theme);
    }

    setupEventListeners() {
        this.searchInput.addEventListener('input', (e) => this.filterHistory(e.target.value));
        this.clearAllBtn.addEventListener('click', () => this.showConfirmModal());

        // 상세 모달
        document.getElementById('close-detail').addEventListener('click', () => this.closeDetailModal());
        document.getElementById('detail-copy').addEventListener('click', () => this.copyItem());
        document.getElementById('detail-open').addEventListener('click', () => this.openItem());
        document.getElementById('detail-delete').addEventListener('click', () => this.deleteItem());
        this.detailModal.querySelector('.modal-backdrop').addEventListener('click', () => this.closeDetailModal());

        // 확인 모달
        document.getElementById('confirm-cancel').addEventListener('click', () => this.closeConfirmModal());
        document.getElementById('confirm-ok').addEventListener('click', () => this.clearAllHistory());
        this.confirmModal.querySelector('.modal-backdrop').addEventListener('click', () => this.closeConfirmModal());
    }

    loadHistory() {
        const history = JSON.parse(localStorage.getItem('qr-history') || '[]');

        if (history.length === 0) {
            this.showEmptyState();
            return;
        }

        this.renderHistory(history);
    }

    renderHistory(history) {
        this.historyList.innerHTML = '';
        this.emptyState.classList.add('hidden');

        // 날짜별 그룹화
        const grouped = this.groupByDate(history);

        for (const [date, items] of Object.entries(grouped)) {
            const group = document.createElement('div');
            group.className = 'date-group';
            group.innerHTML = `<div class="date-header">${date}</div>`;

            items.forEach(item => {
                const el = this.createHistoryItem(item);
                group.appendChild(el);
            });

            this.historyList.appendChild(group);
        }
    }

    groupByDate(history) {
        const groups = {};
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();

        history.forEach(item => {
            const d = new Date(item.timestamp).toDateString();
            let label;
            if (d === today) label = '오늘';
            else if (d === yesterday) label = '어제';
            else label = new Date(item.timestamp).toLocaleDateString('ko-KR');

            if (!groups[label]) groups[label] = [];
            groups[label].push(item);
        });

        return groups;
    }

    createHistoryItem(item) {
        const el = document.createElement('div');
        el.className = 'history-item';
        el.dataset.id = item.id;

        const icon = this.getTypeIcon(item.type);
        const time = new Date(item.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

        el.innerHTML = `
            <div class="item-icon"><i class="fas fa-${icon}"></i></div>
            <div class="item-content">
                <div class="item-text">${this.escapeHtml(item.data)}</div>
                <div class="item-meta">
                    <span class="item-type">${item.type}</span>
                    <span>${time}</span>
                </div>
            </div>
            <i class="fas fa-chevron-right item-arrow"></i>
        `;

        el.addEventListener('click', () => this.showDetail(item));
        return el;
    }

    getTypeIcon(type) {
        const icons = { 'URL 링크': 'link', '이메일': 'envelope', '전화번호': 'phone', 'Wi-Fi 설정': 'wifi', '연락처': 'address-card' };
        return icons[type] || 'qrcode';
    }

    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    filterHistory(query) {
        const history = JSON.parse(localStorage.getItem('qr-history') || '[]');
        const filtered = history.filter(item => item.data.toLowerCase().includes(query.toLowerCase()));

        if (filtered.length === 0) {
            this.historyList.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:2rem;">검색 결과가 없습니다</p>';
        } else {
            this.renderHistory(filtered);
        }
    }

    showDetail(item) {
        this.currentItem = item;
        document.getElementById('detail-type').textContent = item.type;
        document.getElementById('detail-text').textContent = item.data;
        document.getElementById('detail-time').textContent = new Date(item.timestamp).toLocaleString('ko-KR');

        const openBtn = document.getElementById('detail-open');
        if (item.type === 'URL 링크') openBtn.classList.remove('hidden');
        else openBtn.classList.add('hidden');

        this.detailModal.classList.remove('hidden');
    }

    closeDetailModal() { this.detailModal.classList.add('hidden'); }

    async copyItem() {
        if (!this.currentItem) return;
        try {
            await navigator.clipboard.writeText(this.currentItem.data);
            this.showToast('복사되었습니다!');
        } catch (e) {
            console.error('복사 실패');
        }
    }

    openItem() {
        if (!this.currentItem) return;
        let url = this.currentItem.data;
        if (!url.startsWith('http')) url = 'https://' + url;
        window.open(url, '_blank');
    }

    deleteItem() {
        if (!this.currentItem) return;
        let history = JSON.parse(localStorage.getItem('qr-history') || '[]');
        history = history.filter(h => h.id !== this.currentItem.id);
        localStorage.setItem('qr-history', JSON.stringify(history));
        this.closeDetailModal();
        this.loadHistory();
        this.showToast('삭제되었습니다');
    }

    showConfirmModal() { this.confirmModal.classList.remove('hidden'); }
    closeConfirmModal() { this.confirmModal.classList.add('hidden'); }

    clearAllHistory() {
        localStorage.removeItem('qr-history');
        this.closeConfirmModal();
        this.loadHistory();
        this.showToast('모든 이력이 삭제되었습니다');
    }

    showEmptyState() {
        this.historyList.innerHTML = '';
        this.emptyState.classList.remove('hidden');
    }

    showToast(msg) {
        const toast = document.getElementById('toast');
        document.getElementById('toast-message').textContent = msg;
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 2000);
    }
}

document.addEventListener('DOMContentLoaded', () => new HistoryManager());
