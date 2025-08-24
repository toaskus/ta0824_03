# TA 교류분석 진단 시스템

교류분석(TA)을 통한 에너지 유형 진단 및 개인 맞춤 조언 시스템입니다.

## 🚀 주요 기능

- TA 교류분석 진단 테스트
- GPT-4o 기반 개인 맞춤 조언
- 6가지 영역별 상세 분석
- 반응형 웹 디자인

## 📋 진단 영역

1. **에너지 유형 설명** - 가장 많이 사용하는 에너지 유형 분석
2. **발생 이슈** - 가장 사용하지 않는 에너지로 인한 문제점
3. **개인 성장** - 개인 발전을 위한 구체적 조언
4. **대인관계** - 인간관계 개선을 위한 조언
5. **리더십 개발** - 리더십 역량 향상을 위한 조언
6. **목표 설정** - 목표 설정과 성취를 위한 전략

## ⚙️ 설정 방법

### 1. OpenAI API 키 설정

`js/config.js` 파일에서 API 키를 설정하세요:

```javascript
const config = {
    openai: {
        apiKey: 'your-openai-api-key-here',
        // ... 기타 설정
    }
};
```

### 2. API 키 발급

1. [OpenAI Platform](https://platform.openai.com/)에 가입
2. API Keys 섹션에서 새 키 생성
3. 생성된 키를 `.env.local` 파일에 입력

## 🛠️ 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **AI**: OpenAI GPT-4o API
- **Charts**: Chart.js
- **Styling**: Pretendard 폰트

## 📁 프로젝트 구조

```
ta-test-0824_01/
├── assets/
│   └── images/
│       ├── logo.png
│       └── main-image.png
├── css/
│   └── style.css
├── js/
│   ├── questions.js      # 진단 질문 데이터
│   └── script.js         # 메인 로직
├── index.html            # 메인 페이지
└── README.md
```

## 🚀 실행 방법

1. 프로젝트 클론 또는 다운로드
2. OpenAI API 키 설정
3. 로컬 서버 실행 (Live Server 등)
4. 브라우저에서 `index.html` 열기

## 📝 주의사항

- OpenAI API 키는 절대 공개 저장소에 커밋하지 마세요
- `.env.local` 파일은 `.gitignore`에 추가되어야 합니다
- API 사용량에 따른 비용이 발생할 수 있습니다

## 🔄 다음 단계

- [ ] Supabase 연동 (사용자 인증)
- [ ] 메일 인증 시스템
- [ ] Vercel 배포
- [ ] 결과 데이터 저장 및 분석

## 📞 문의

프로젝트 관련 문의사항이 있으시면 연락주세요.
