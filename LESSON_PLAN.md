# 📚 PWA 기반 QR 코드 스캐너 만들기 수업자료

> **수업 목표**: PWA(Progressive Web App) 개념을 이해하고, 웹 기술만으로 QR 코드 스캐너 앱을 만들어봅니다.

---

## 📋 수업 개요

| 항목 | 내용 |
|------|------|
| **대상** | 웹 개발 기초를 배운 학생 |
| **소요 시간** | 2~3시간 (실습 포함) |
| **난이도** | ⭐⭐⭐ (중급) |
| **준비물** | PC, 웹 브라우저(Chrome 권장), 코드 에디터(VS Code) |

### 사전 지식
- HTML/CSS 기초
- JavaScript 기초 (변수, 함수, 이벤트)

---

## 🎯 학습 목표

이 수업을 마치면 다음을 할 수 있습니다:

1. ✅ **PWA**가 무엇인지 설명할 수 있다
2. ✅ 웹에서 **카메라에 접근**하는 방법을 이해한다
3. ✅ **Canvas API**를 활용하여 이미지를 처리할 수 있다
4. ✅ **LocalStorage**로 데이터를 저장할 수 있다
5. ✅ 간단한 QR 코드 스캐너 앱을 만들 수 있다

---

## 📖 이론 수업 (30분)

### 1. PWA란 무엇인가요?

**PWA (Progressive Web App)** = 웹사이트 + 앱의 장점을 합친 것

```
🌐 웹사이트의 장점          📱 앱의 장점
- URL로 바로 접속          - 오프라인에서도 동작
- 설치 불필요              - 홈 화면에 아이콘
- 업데이트 즉시 반영        - 푸시 알림 가능
        
        ↘️         ↙️
           PWA
        (둘 다 가능!)
```

#### PWA의 3가지 핵심 요소

| 요소 | 역할 | 파일 |
|------|------|------|
| **Manifest** | 앱 이름, 아이콘, 색상 정의 | `manifest.json` |
| **Service Worker** | 오프라인 캐싱, 백그라운드 작업 | `sw.js` |
| **HTTPS** | 보안 연결 (localhost 예외) | 서버 설정 |

---

### 2. 카메라 접근하기 (WebRTC)

브라우저에서 카메라에 접근하려면 `getUserMedia` API를 사용합니다.

```javascript
// 카메라 접근 요청
const stream = await navigator.mediaDevices.getUserMedia({
    video: {
        facingMode: 'environment'  // 후면 카메라
    }
});

// 비디오 요소에 연결
document.getElementById('video').srcObject = stream;
```

#### 💡 알아두기
- **권한 필요**: 사용자가 "허용"을 눌러야 카메라 사용 가능
- **HTTPS 필수**: localhost 외에는 HTTPS 환경에서만 동작
- **facingMode**: `'user'`(전면), `'environment'`(후면)

---

### 3. Canvas로 이미지 처리하기

카메라 영상에서 프레임을 캡처하려면 Canvas를 사용합니다.

```javascript
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// 비디오 프레임을 캔버스에 그리기
ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

// 픽셀 데이터 가져오기
const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
```

---

### 4. jsQR 라이브러리

QR 코드를 디코딩하기 위해 **jsQR** 라이브러리를 사용합니다.

```html
<script src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js"></script>
```

```javascript
// QR 코드 디코딩
const code = jsQR(imageData.data, imageData.width, imageData.height);

if (code) {
    console.log('QR 코드 내용:', code.data);
}
```

---

### 5. LocalStorage로 데이터 저장

브라우저에 데이터를 영구적으로 저장할 수 있습니다.

```javascript
// 저장
localStorage.setItem('key', 'value');

// 불러오기
const value = localStorage.getItem('key');

// 객체/배열 저장 (JSON 변환 필요)
const history = [{ id: 1, data: 'hello' }];
localStorage.setItem('history', JSON.stringify(history));

// 불러오기
const loaded = JSON.parse(localStorage.getItem('history'));
```

---

## 💻 실습 수업 (1.5~2시간)

### 실습 1: 프로젝트 구조 만들기 (10분)

폴더를 만들고 기본 파일을 생성합니다.

```
📂 my-qr-scanner/
├── 📄 index.html
├── 📄 styles.css
├── 📄 app.js
├── 📄 manifest.json
└── 📄 sw.js
```

---

### 실습 2: HTML 기본 구조 (15분)

`index.html` 파일을 작성합니다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My QR Scanner</title>
    
    <!-- PWA 설정 -->
    <link rel="manifest" href="manifest.json">
    
    <!-- 스타일 -->
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <h1>📱 QR 스캐너</h1>
    
    <!-- 카메라 화면 -->
    <div class="scanner">
        <video id="video" autoplay playsinline></video>
        <canvas id="canvas"></canvas>
    </div>
    
    <!-- 결과 표시 -->
    <div id="result" class="result">
        <p>QR 코드를 카메라에 비춰주세요</p>
    </div>
    
    <!-- jsQR 라이브러리 -->
    <script src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js"></script>
    <script src="app.js"></script>
</body>
</html>
```

#### ✏️ 학생 활동
> HTML 코드에서 각 요소의 역할을 설명해보세요.

---

### 실습 3: CSS 스타일링 (15분)

`styles.css` 파일을 작성합니다.

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', sans-serif;
    background: #1a1a2e;
    color: white;
    min-height: 100vh;
    padding: 20px;
}

h1 {
    text-align: center;
    margin-bottom: 20px;
}

.scanner {
    position: relative;
    max-width: 400px;
    margin: 0 auto;
    border-radius: 16px;
    overflow: hidden;
}

#video {
    width: 100%;
    display: block;
}

#canvas {
    display: none;  /* 화면에 보이지 않음 */
}

.result {
    max-width: 400px;
    margin: 20px auto;
    padding: 20px;
    background: #252542;
    border-radius: 12px;
    text-align: center;
}

.result.success {
    background: #10b981;
}
```

#### ✏️ 학생 활동
> 1. 배경색을 마음에 드는 색으로 바꿔보세요
> 2. `.result.success` 클래스는 언제 사용될까요?

---

### 실습 4: JavaScript 핵심 로직 (30분)

`app.js` 파일을 작성합니다.

```javascript
// 1. DOM 요소 가져오기
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const result = document.getElementById('result');

// 2. 카메라 시작 함수
async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
        });
        video.srcObject = stream;
        
        // 비디오가 준비되면 스캔 시작
        video.addEventListener('loadeddata', () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            scan();
        });
    } catch (error) {
        result.innerHTML = '❌ 카메라를 사용할 수 없습니다';
        console.error(error);
    }
}

// 3. QR 코드 스캔 함수
function scan() {
    // 비디오 프레임을 캔버스에 그리기
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // 이미지 데이터 가져오기
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // QR 코드 디코딩 시도
    const code = jsQR(imageData.data, imageData.width, imageData.height);
    
    if (code) {
        // QR 코드 인식 성공!
        showResult(code.data);
    } else {
        // 다음 프레임 스캔
        requestAnimationFrame(scan);
    }
}

// 4. 결과 표시 함수
function showResult(data) {
    result.innerHTML = `✅ 인식 완료!<br><strong>${data}</strong>`;
    result.classList.add('success');
    
    // 3초 후 다시 스캔
    setTimeout(() => {
        result.innerHTML = 'QR 코드를 카메라에 비춰주세요';
        result.classList.remove('success');
        scan();
    }, 3000);
}

// 5. 앱 시작
startCamera();
```

#### 💡 코드 설명

| 줄 | 설명 |
|---|------|
| 1-4 | HTML 요소를 JavaScript로 가져옵니다 |
| 7-20 | 카메라를 시작하고 비디오 스트림을 연결합니다 |
| 23-38 | 매 프레임마다 QR 코드가 있는지 확인합니다 |
| 41-51 | QR 코드를 찾으면 결과를 화면에 표시합니다 |

#### ✏️ 학생 활동
> 1. `requestAnimationFrame`은 무슨 역할을 하나요?
> 2. 3초 대신 5초 후에 다시 스캔하려면 어떻게 수정할까요?

---

### 실습 5: PWA 설정 (15분)

#### manifest.json

```json
{
    "name": "My QR Scanner",
    "short_name": "QR Scanner",
    "description": "간단한 QR 코드 스캐너",
    "start_url": "/index.html",
    "display": "standalone",
    "background_color": "#1a1a2e",
    "theme_color": "#8b5cf6"
}
```

#### sw.js (Service Worker)

```javascript
const CACHE_NAME = 'qr-scanner-v1';
const FILES = ['index.html', 'styles.css', 'app.js'];

// 설치 시 파일 캐싱
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES))
    );
});

// 요청 시 캐시에서 응답
self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request)
            .then(res => res || fetch(e.request))
    );
});
```

#### ✏️ 학생 활동
> manifest.json에서 앱 이름을 자신만의 이름으로 바꿔보세요

---

### 실습 6: 테스트하기 (15분)

#### 1. 서버 실행

```bash
# 터미널에서 실행
cd my-qr-scanner
npx serve .
```

#### 2. 브라우저에서 열기
- http://localhost:3000 접속

#### 3. QR 코드 테스트
- 구글에서 "QR 코드 생성기" 검색
- 테스트용 QR 코드 생성
- 카메라에 비춰서 인식 테스트

---

## 🎨 심화 학습 (선택)

### 과제 1: 스캔 이력 저장하기

```javascript
// 이력 저장 함수
function saveHistory(data) {
    const history = JSON.parse(localStorage.getItem('qr-history') || '[]');
    history.push({
        data: data,
        time: new Date().toLocaleString()
    });
    localStorage.setItem('qr-history', JSON.stringify(history));
}
```

### 과제 2: 진동 피드백 추가하기

```javascript
// QR 코드 인식 시 진동
if ('vibrate' in navigator) {
    navigator.vibrate(100);  // 100ms 진동
}
```

### 과제 3: 다크/라이트 모드 토글

```javascript
function toggleTheme() {
    const body = document.body;
    body.classList.toggle('light-mode');
}
```

---

## 🔍 자주 묻는 질문 (FAQ)

### Q1. 카메라가 안 켜져요
**A**: 브라우저에서 카메라 권한을 허용했는지 확인하세요. 주소창 왼쪽의 자물쇠 아이콘을 클릭하면 권한 설정을 볼 수 있습니다.

### Q2. 모바일에서 테스트하고 싶어요
**A**: 같은 Wi-Fi에 연결된 상태에서 PC의 IP 주소로 접속하세요.
```
예: http://192.168.0.10:3000
```

### Q3. QR 코드가 인식이 안 돼요
**A**: 다음을 확인해보세요:
- QR 코드가 화면 중앙에 있는지
- 조명이 충분한지
- QR 코드가 너무 작거나 기울어지지 않았는지

---

## 📝 평가 기준

| 항목 | 배점 | 기준 |
|------|------|------|
| HTML 구조 | 20점 | 필수 요소 포함 여부 |
| CSS 스타일 | 20점 | 기본 스타일 적용 여부 |
| JavaScript 로직 | 40점 | 카메라 연결, QR 인식 동작 여부 |
| PWA 설정 | 10점 | manifest, SW 파일 존재 여부 |
| 추가 기능 | 10점 | 이력 저장, 진동 등 구현 여부 |

---

## 📚 참고 자료

- [MDN - getUserMedia](https://developer.mozilla.org/ko/docs/Web/API/MediaDevices/getUserMedia)
- [MDN - Canvas API](https://developer.mozilla.org/ko/docs/Web/API/Canvas_API)
- [jsQR GitHub](https://github.com/cozmo/jsQR)
- [web.dev - PWA](https://web.dev/progressive-web-apps/)

---

## 🏆 도전 과제

완성 후 다음 기능을 추가해보세요:

1. ⬜ 스캔 이력 페이지 만들기
2. ⬜ 갤러리에서 이미지 선택하여 QR 인식하기
3. ⬜ URL 감지 시 자동으로 링크 버튼 표시하기
4. ⬜ 플래시(손전등) 토글 버튼 추가하기
5. ⬜ 스캔 성공 시 사운드 재생하기

---

**수업 자료 끝** | Made with ❤️ for Education
