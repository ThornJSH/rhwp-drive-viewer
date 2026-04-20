# rhwp-drive-viewer

구글 드라이브에서 HWP/HWPX 문서를 바로 열어보고 편집할 수 있게 해주는 프로젝트입니다. 이 프로젝트는 [rhwp](https://github.com/edwardkim/rhwp) 라이브러리를 기반으로 구글 워크스페이스 마켓플레이스 등록을 목적으로 구축되었습니다.

## 🚀 주요 기능
- 구글 드라이브 "연결할 앱" 연동
- HWP/HWPX 문서 뷰어 및 에디터 기능
- 편집된 문서를 구글 드라이브에 직접 저장 (Save to Drive)

## 🛠 개발 환경 구축

이 프로젝트는 [Vite](https://vitejs.dev/)를 사용합니다.

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
프로젝트 루트에 `.env` 파일을 생성하고 다음 내용을 입력하세요 (배포된 앱의 키는 보안을 위해 별도로 관리됩니다).
```env
VITE_GOOGLE_CLIENT_ID=여러분의_클라이언트_ID
VITE_GOOGLE_API_KEY=여러분의_API_키
```
`.env.example` 파일을 참고하여 설정할 수 있습니다.

### 3. 로컬 서버 실행
```bash
npm run dev
```
기본적으로 `http://localhost:3000`에서 실행됩니다.

## 🤝 협업 가이드
다른 개발자들의 참여를 환영합니다! 

1. 이 저장소를 포크(Fork)합니다.
2. 각자 도메인이나 로컬 환경에 맞춰 `.env` 파일을 설정합니다.
3. 새로운 기능이나 버그 수정을 진행합니다.
4. 모든 코드가 완료되면 `Pull Request`를 보내주세요.

### 주의사항
- 소스 코드 내에 실제 API 키를 직접 하드코딩하지 마세요. 반드시 환경 변수를 사용해야 합니다.
- `public/` 폴더 내의 정적 자산(WASM 등)은 빌드된 결과물입니다.

## 📝 라이선스
이 프로젝트는 [rhwp](https://github.com/edwardkim/rhwp)의 라이선스 정책을 따릅니다.
