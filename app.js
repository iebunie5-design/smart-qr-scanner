/**
 * Smart QR Scanner - Main Application
 * PWA 기반 QR 코드 스캐너
 */

class QRScanner {
    constructor() {
        // DOM 요소
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.loadingScreen = document.getElementById('loading-screen');
        this.app = document.getElementById('app');
        this.cameraError = document.getElementById('camera-error');

        // 버튼
        this.flashBtn = document.getElementById('flash-btn');
        this.switchCameraBtn = document.getElementById('switch-camera-btn');
        this.galleryBtn = document.getElementById('gallery-btn');
        this.fileInput = document.getElementById('file-input');
        this.retryCamera = document.getElementById('retry-camera');
        this.themeToggle = document.getElementById('theme-toggle');

        // 모달
        this.resultModal = document.getElementById('result-modal');
        this.resultText = document.getElementById('result-text');
        this.resultTypeBadge = document.getElementById('result-type-badge');
        this.copyBtn = document.getElementById('copy-btn');
        this.openBtn = document.getElementById('open-btn');
        this.closeModalBtn = document.getElementById('close-modal-btn');

        // 상태
        this.stream = null;
        this.isScanning = false;
        this.flashOn = false;
        this.facingMode = 'environment'; // 후면 카메라
        this.lastScannedCode = null;
        this.scanDebounceTime = 2000; // 2초 딜레이

        // 초기화
        this.init();
    }

    async init() {
        // 테마 로드
        this.loadTheme();

        // 이벤트 리스너 설정
        this.setupEventListeners();

        // 카메라 시작
        await this.startCamera();

        // Service Worker 등록
        this.registerServiceWorker();
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('qr-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    updateThemeIcon(theme) {
        const icon = this.themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('qr-theme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    setupEventListeners() {
        // 테마 토글
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // 플래시 토글
        this.flashBtn.addEventListener('click', () => this.toggleFlash());

        // 카메라 전환
        this.switchCameraBtn.addEventListener('click', () => this.switchCamera());

        // 갤러리에서 선택
        this.galleryBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // 카메라 재시도
        this.retryCamera.addEventListener('click', () => this.startCamera());

        // 모달 버튼
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.openBtn.addEventListener('click', () => this.openUrl());
        this.closeModalBtn.addEventListener('click', () => this.closeModal());

        // 모달 배경 클릭시 닫기
        this.resultModal.querySelector('.modal-backdrop').addEventListener('click', () => this.closeModal());
    }

    async startCamera() {
        try {
            // 기존 스트림 정리
            this.stopCamera();

            // 카메라 권한 요청
            const constraints = {
                video: {
                    facingMode: this.facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;

            await this.video.play();

            // 캔버스 크기 설정
            this.canvas.width = this.video.videoWidth;
            this.canvas.height = this.video.videoHeight;

            // 로딩 화면 숨기기
            this.hideLoading();

            // 카메라 에러 숨기기
            this.cameraError.classList.add('hidden');

            // 스캔 시작
            this.startScanning();

            console.log('📷 카메라 시작됨');

        } catch (error) {
            console.error('카메라 에러:', error);
            this.hideLoading();
            this.showCameraError();
        }
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        this.isScanning = false;
    }

    hideLoading() {
        this.loadingScreen.classList.add('fade-out');
        this.app.classList.remove('hidden');
        setTimeout(() => {
            this.loadingScreen.classList.add('hidden');
        }, 500);
    }

    showCameraError() {
        this.cameraError.classList.remove('hidden');
    }

    startScanning() {
        this.isScanning = true;
        this.scan();
    }

    scan() {
        if (!this.isScanning) return;

        if (this.video.readyState === this.video.HAVE_ENOUGH_DATA) {
            // 프레임 캡처
            this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);

            // QR 코드 디코딩
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert'
            });

            if (code && code.data) {
                // 중복 스캔 방지
                if (this.lastScannedCode !== code.data) {
                    this.lastScannedCode = code.data;
                    this.handleScanResult(code.data);

                    // 딜레이 후 재스캔 허용
                    setTimeout(() => {
                        this.lastScannedCode = null;
                    }, this.scanDebounceTime);
                }
            }
        }

        // 다음 프레임
        requestAnimationFrame(() => this.scan());
    }

    handleScanResult(data) {
        console.log('✅ QR 코드 인식:', data);

        // 진동 피드백
        this.vibrate();

        // 사운드 피드백
        this.playSound();

        // 이력 저장
        this.saveToHistory(data);

        // 결과 표시
        this.showResult(data);
    }

    vibrate() {
        if ('vibrate' in navigator) {
            navigator.vibrate(100);
        }
    }

    playSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 880; // A5 음
            oscillator.type = 'sine';
            gainNode.gain.value = 0.1;

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            console.log('사운드 재생 실패');
        }
    }

    showResult(data) {
        // 데이터 타입 감지
        const type = this.detectDataType(data);

        // 모달 업데이트
        this.resultText.textContent = data;
        this.resultTypeBadge.textContent = type.label;

        // URL이면 열기 버튼 표시
        if (type.isUrl) {
            this.openBtn.classList.remove('hidden');
            this.currentUrl = data;
        } else {
            this.openBtn.classList.add('hidden');
            this.currentUrl = null;
        }

        // 모달 표시
        this.resultModal.classList.remove('hidden');

        // 스캔 일시 중지
        this.isScanning = false;
    }

    detectDataType(data) {
        // URL 패턴
        const urlPattern = /^(https?:\/\/|www\.)/i;
        if (urlPattern.test(data)) {
            return { label: 'URL 링크', isUrl: true };
        }

        // 이메일 패턴
        const emailPattern = /^mailto:|^[^\s@]+@[^\s@]+\.[^\s@]+$/i;
        if (emailPattern.test(data)) {
            return { label: '이메일', isUrl: false };
        }

        // 전화번호 패턴
        const phonePattern = /^tel:|^[\d\-\+\s\(\)]+$/;
        if (phonePattern.test(data) && data.length >= 8) {
            return { label: '전화번호', isUrl: false };
        }

        // Wi-Fi 설정
        if (data.startsWith('WIFI:')) {
            return { label: 'Wi-Fi 설정', isUrl: false };
        }

        // vCard
        if (data.startsWith('BEGIN:VCARD')) {
            return { label: '연락처', isUrl: false };
        }

        return { label: '텍스트', isUrl: false };
    }

    saveToHistory(data) {
        const history = JSON.parse(localStorage.getItem('qr-history') || '[]');

        const newEntry = {
            id: Date.now(),
            data: data,
            type: this.detectDataType(data).label,
            timestamp: new Date().toISOString()
        };

        // 최신 항목을 맨 앞에 추가
        history.unshift(newEntry);

        // 최대 100개까지만 저장
        if (history.length > 100) {
            history.pop();
        }

        localStorage.setItem('qr-history', JSON.stringify(history));
        console.log('💾 이력 저장됨');
    }

    async copyToClipboard() {
        try {
            await navigator.clipboard.writeText(this.resultText.textContent);
            this.showToast('복사되었습니다!');
        } catch (e) {
            // 폴백: 구형 방식
            const textArea = document.createElement('textarea');
            textArea.value = this.resultText.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('복사되었습니다!');
        }
    }

    openUrl() {
        if (this.currentUrl) {
            // URL이 http로 시작하지 않으면 추가
            let url = this.currentUrl;
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                url = 'https://' + url;
            }
            window.open(url, '_blank');
        }
    }

    closeModal() {
        this.resultModal.classList.add('hidden');
        // 스캔 재개
        this.isScanning = true;
        this.scan();
    }

    showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');

        toastMessage.textContent = message;
        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 2000);
    }

    async toggleFlash() {
        if (!this.stream) return;

        const track = this.stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities();

        if (!capabilities.torch) {
            this.showToast('이 기기는 플래시를 지원하지 않습니다');
            return;
        }

        this.flashOn = !this.flashOn;

        try {
            await track.applyConstraints({
                advanced: [{ torch: this.flashOn }]
            });

            this.flashBtn.classList.toggle('active', this.flashOn);
            this.showToast(this.flashOn ? '플래시 켜짐' : '플래시 꺼짐');
        } catch (e) {
            console.error('플래시 토글 실패:', e);
            this.showToast('플래시 제어 실패');
        }
    }

    async switchCamera() {
        this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
        await this.startCamera();
        this.showToast(this.facingMode === 'environment' ? '후면 카메라' : '전면 카메라');
    }

    async handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        // 로딩 표시
        this.showToast('이미지 분석 중...');

        const img = new Image();
        img.onload = () => {
            // 최적 크기로 리사이징 (너무 큰 이미지는 인식률 저하)
            const maxSize = 1024;
            let width = img.width;
            let height = img.height;

            if (width > maxSize || height > maxSize) {
                if (width > height) {
                    height = Math.round((height * maxSize) / width);
                    width = maxSize;
                } else {
                    width = Math.round((width * maxSize) / height);
                    height = maxSize;
                }
            }

            this.canvas.width = width;
            this.canvas.height = height;
            this.ctx.drawImage(img, 0, 0, width, height);

            // 여러 방식으로 QR 코드 스캔 시도
            let code = this.tryDecodeQR();

            if (code) {
                this.handleScanResult(code.data);
            } else {
                // 실패 시 원본 크기로 재시도
                this.canvas.width = img.width;
                this.canvas.height = img.height;
                this.ctx.drawImage(img, 0, 0);
                code = this.tryDecodeQR();

                if (code) {
                    this.handleScanResult(code.data);
                } else {
                    this.showToast('QR 코드를 찾을 수 없습니다. 다른 이미지를 시도해주세요.');
                }
            }

            // URL 해제
            URL.revokeObjectURL(img.src);
        };

        img.onerror = () => {
            this.showToast('이미지를 불러올 수 없습니다');
        };

        img.src = URL.createObjectURL(file);

        // 입력 초기화 (같은 파일 다시 선택 가능하도록)
        event.target.value = '';
    }

    tryDecodeQR() {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);

        // 1차 시도: 기본 스캔
        let code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert'
        });

        if (code) return code;

        // 2차 시도: 반전 시도
        code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'onlyInvert'
        });

        if (code) return code;

        // 3차 시도: 양쪽 다 시도
        code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth'
        });

        if (code) return code;

        // 4차 시도: 콘트라스트 높여서 재시도
        this.enhanceContrast(imageData);
        this.ctx.putImageData(imageData, 0, 0);
        const enhancedData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);

        code = jsQR(enhancedData.data, enhancedData.width, enhancedData.height, {
            inversionAttempts: 'attemptBoth'
        });

        return code;
    }

    enhanceContrast(imageData) {
        const data = imageData.data;
        const factor = 1.5; // 콘트라스트 계수

        for (let i = 0; i < data.length; i += 4) {
            // 그레이스케일 변환
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

            // 콘트라스트 강화
            const enhanced = Math.min(255, Math.max(0, ((gray - 128) * factor) + 128));

            // 이진화 (임계값 기준)
            const bw = enhanced > 128 ? 255 : 0;

            data[i] = bw;
            data[i + 1] = bw;
            data[i + 2] = bw;
        }
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                await navigator.serviceWorker.register('sw.js');
                console.log('✅ Service Worker 등록됨');
            } catch (e) {
                console.log('Service Worker 등록 실패:', e);
            }
        }
    }
}

// 앱 시작
document.addEventListener('DOMContentLoaded', () => {
    new QRScanner();
});
