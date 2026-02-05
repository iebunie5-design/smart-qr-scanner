/**
 * Settings Page - 설정 관리
 */
class SettingsManager {
    constructor() {
        this.darkModeToggle = document.getElementById('dark-mode-toggle');
        this.soundToggle = document.getElementById('sound-toggle');
        this.vibrationToggle = document.getElementById('vibration-toggle');
        this.clearHistoryBtn = document.getElementById('clear-history');
        this.init();
    }

    init() {
        this.loadSettings();
        this.setupEventListeners();
    }

    loadSettings() {
        const theme = localStorage.getItem('qr-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        this.darkModeToggle.checked = theme === 'dark';

        const sound = localStorage.getItem('qr-sound') !== 'false';
        this.soundToggle.checked = sound;

        const vibration = localStorage.getItem('qr-vibration') !== 'false';
        this.vibrationToggle.checked = vibration;
    }

    setupEventListeners() {
        this.darkModeToggle.addEventListener('change', (e) => {
            const theme = e.target.checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('qr-theme', theme);
            this.showToast(theme === 'dark' ? '다크 모드 활성화' : '라이트 모드 활성화');
        });

        this.soundToggle.addEventListener('change', (e) => {
            localStorage.setItem('qr-sound', e.target.checked);
            this.showToast(e.target.checked ? '사운드 켜짐' : '사운드 꺼짐');
        });

        this.vibrationToggle.addEventListener('change', (e) => {
            localStorage.setItem('qr-vibration', e.target.checked);
            this.showToast(e.target.checked ? '진동 켜짐' : '진동 꺼짐');
        });

        this.clearHistoryBtn.addEventListener('click', () => {
            if (confirm('모든 스캔 이력을 삭제하시겠습니까?')) {
                localStorage.removeItem('qr-history');
                this.showToast('이력이 삭제되었습니다');
            }
        });
    }

    showToast(msg) {
        const toast = document.getElementById('toast');
        document.getElementById('toast-message').textContent = msg;
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 2000);
    }
}

document.addEventListener('DOMContentLoaded', () => new SettingsManager());
