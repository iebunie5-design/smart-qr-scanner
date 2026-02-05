# 📱 Smart QR Scanner

> 빠르고 간편한 PWA 기반 QR 코드 스캐너 앱

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

---

## ✨ 주요 기능

### 🔍 실시간 QR 스캔
- 카메라를 통한 **실시간 QR 코드 인식**
- 빠른 스캔 속도와 높은 인식률
- 스캔 성공 시 **진동 및 사운드 피드백**

### 🖼️ 갤러리 이미지 스캔
- 저장된 이미지에서 QR 코드 인식
- **4단계 스캔 알고리즘**으로 높은 인식률
  - 기본 스캔 → 반전 스캔 → 양방향 시도 → 콘트라스트 강화
- 자동 이미지 리사이징으로 최적화

### 📋 스캔 이력 관리
- 모든 스캔 결과 **자동 저장**
- 날짜별 그룹화 (오늘, 어제, 이전 날짜)
- 검색 및 삭제 기능
- 최대 100개 이력 보관

### 🎨 사용자 설정
- **다크 모드 / 라이트 모드** 지원
- 사운드 On/Off
- 진동 On/Off
- 전체 이력 삭제

### 💡 추가 기능
- **플래시(손전등)** 제어
- 전면/후면 카메라 전환
- URL 자동 감지 및 브라우저 열기
- 텍스트 복사 기능

---

## 🚀 시작하기

### 요구사항
- 최신 웹 브라우저 (Chrome, Firefox, Safari, Edge)
- 카메라 권한 허용

### 로컬 실행

```bash
# 1. 프로젝트 폴더로 이동
cd smart-qr-scanner

# 2. 로컬 서버 실행 (npx 사용)
npx serve .

# 또는 Python 사용
python -m http.server 3000
```

### 접속
- **PC**: http://localhost:3000
- **모바일**: 같은 네트워크에서 `http://[PC IP]:3000`

---

## 📁 프로젝트 구조

```
📂 smart-qr-scanner/
│
├── 📄 index.html         # 메인 스캐너 페이지
├── 📄 history.html       # 스캔 이력 페이지
├── 📄 settings.html      # 설정 페이지
│
├── 📄 styles.css         # 메인 스타일시트
├── 📄 history.css        # 이력 페이지 스타일
├── 📄 settings.css       # 설정 페이지 스타일
│
├── 📄 app.js             # 스캐너 핵심 로직
├── 📄 history.js         # 이력 관리 로직
├── 📄 settings.js        # 설정 관리 로직
│
├── 📄 manifest.json      # PWA 매니페스트
├── 📄 sw.js              # Service Worker
│
└── 📂 icons/             # 앱 아이콘
    ├── icon-192.png
    └── icon-512.png
```

---

## 🛠️ 기술 스택

| 분류 | 기술 |
|------|------|
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) |
| **QR 스캔** | [jsQR](https://github.com/cozmo/jsQR) 라이브러리 |
| **카메라** | WebRTC (getUserMedia API) |
| **저장소** | LocalStorage |
| **아이콘** | Font Awesome 6 |
| **폰트** | Google Fonts (Outfit) |
| **PWA** | Service Worker, Web App Manifest |

---

## 📱 지원 QR 코드 형식

| 형식 | 설명 | 동작 |
|------|------|------|
| 🔗 **URL** | 웹 주소 | 브라우저에서 열기 |
| ✉️ **이메일** | mailto: 또는 이메일 주소 | 복사 |
| 📞 **전화번호** | tel: 또는 숫자 | 복사 |
| 📶 **Wi-Fi** | WIFI:S:네트워크;... | 정보 표시 |
| 👤 **연락처** | vCard 형식 | 정보 표시 |
| 📝 **텍스트** | 기타 모든 텍스트 | 복사 |

---

## 🎨 디자인 특징

- **다크 모드 기본**: 눈의 피로 감소
- **글래스모피즘**: 현대적인 반투명 UI
- **그라데이션 포인트 컬러**: 보라색 계열 (#8b5cf6)
- **부드러운 애니메이션**: 스캔 라인, 버튼 호버 효과
- **반응형 디자인**: 모바일 최적화

---

## 📋 화면 설명

### 1. 스캐너 화면 (index.html)
- 실시간 카메라 뷰
- QR 코드 스캔 가이드 프레임
- 플래시, 카메라 전환, 갤러리 버튼

### 2. 이력 화면 (history.html)
- 날짜별 스캔 기록 목록
- 검색 기능
- 개별 삭제 및 전체 삭제

### 3. 설정 화면 (settings.html)
- 다크 모드 토글
- 사운드/진동 설정
- 이력 삭제

---

## ⚠️ 주의사항

### 카메라 권한
- 첫 실행 시 카메라 권한을 **허용**해야 스캔이 가능합니다
- 권한 거부 시 설정에서 수동으로 허용해주세요

### HTTPS 요구사항
- 로컬(localhost) 외의 환경에서는 **HTTPS**가 필요합니다
- 모바일에서 테스트 시 같은 네트워크의 IP로 접속하세요

### 브라우저 호환성
- Chrome, Edge: ✅ 완벽 지원
- Firefox: ✅ 지원
- Safari: ⚠️ 일부 기능 제한 (플래시 등)

---

## 📄 라이선스

이 프로젝트는 MIT 라이선스를 따릅니다.

---

## 🙏 크레딧

- **QR 스캔**: [jsQR](https://github.com/cozmo/jsQR) by Cosmo Wolfe
- **아이콘**: [Font Awesome](https://fontawesome.com/)
- **폰트**: [Outfit](https://fonts.google.com/specimen/Outfit) by Google Fonts

---

## 📞 문의

문제가 있거나 개선 사항이 있으시면 이슈를 등록해주세요!

---

**Made with ❤️ using PWA Technology**
