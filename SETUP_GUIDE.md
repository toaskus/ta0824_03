# 🔐 메일 인증 시스템 설정 가이드

TA 교류분석 진단 시스템의 메일 인증 기능을 설정하는 방법을 안내합니다.

## 📋 목차

1. [Python 환경 설정](#1-python-환경-설정)
2. [인증 코드 생성](#2-인증-코드-생성)
3. [Supabase 프로젝트 설정](#3-supabase-프로젝트-설정)
4. [데이터베이스 스키마 생성](#4-데이터베이스-스키마-생성)
5. [프론트엔드 설정](#5-프론트엔드-설정)
6. [테스트 및 검증](#6-테스트-및-검증)

---

## 1. Python 환경 설정

### 1-1. Python 설치 확인
```bash
python --version
# Python 3.7 이상 필요
```

### 1-2. 필요한 패키지 설치
```bash
pip install pandas
```

---

## 2. 인증 코드 생성

### 2-1. Python 프로그램 실행
```bash
python generate_auth_codes.py
```

### 2-2. 생성된 파일 확인
- `auth_codes.json`: JSON 형식의 인증 코드
- `auth_codes.csv`: CSV 형식의 인증 코드

### 2-3. 출력 예시
```
🔐 TA 교류분석 진단 시스템 - 메일 인증 코드 생성기
============================================================
총 50개의 이메일에 대해 인증 코드를 생성합니다...
✅ user001@example.com: ABC123 (만료: 2024-08-25 15:30)
✅ user002@example.com: DEF456 (만료: 2024-08-25 15:30)
...

✅ 인증 코드가 auth_codes.json에 저장되었습니다.
✅ 인증 코드가 auth_codes.csv에 저장되었습니다.
```

---

## 3. Supabase 프로젝트 설정

### 3-1. Supabase 계정 생성
1. [Supabase](https://supabase.com) 접속
2. GitHub 계정으로 로그인
3. "New Project" 클릭

### 3-2. 프로젝트 생성
1. **Organization**: 개인 또는 팀 선택
2. **Name**: `ta-diagnosis-system` (또는 원하는 이름)
3. **Database Password**: 안전한 비밀번호 설정
4. **Region**: 가까운 지역 선택 (예: `Asia Pacific (Singapore)`)
5. **Pricing Plan**: Free tier 선택

### 3-3. 프로젝트 정보 확인
프로젝트 대시보드에서 다음 정보를 확인하세요:
- **Project URL**: `https://nqezvrlmxmkwmytxqkic.supabase.co`
- **anon public key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xZXp2cmxteG1rd215dHhxa2ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwMjI4MDksImV4cCI6MjA3MTU5ODgwOX0.rmJW2mg4cdm8aOTiuBkilFhbdBi_w4vwBL31hMbbKNI`

---

## 4. 데이터베이스 스키마 생성

### 4-1. SQL Editor 접속
1. Supabase 프로젝트 대시보드
2. 왼쪽 메뉴에서 "SQL Editor" 클릭
3. "New query" 클릭

### 4-2. 스키마 실행
1. `supabase_schema.sql` 파일 내용을 복사
2. SQL Editor에 붙여넣기
3. "Run" 버튼 클릭

### 4-3. 테이블 생성 확인
왼쪽 메뉴의 "Table Editor"에서 다음 테이블들이 생성되었는지 확인:
- `auth_codes`: 인증 코드 관리
- `diagnosis_results`: 진단 결과 저장
- `user_sessions`: 사용자 세션 관리

---

## 5. 프론트엔드 설정

### 5-1. Supabase 설정 업데이트
`js/supabase.js` 파일에서 다음 정보를 업데이트:

```javascript
const supabaseUrl = 'https://xxxxxxxxxxxxx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

### 5-2. 인증 코드 데이터 업로드
Python으로 생성된 인증 코드를 Supabase에 업로드:

#### 방법 1: Supabase Dashboard 사용
1. "Table Editor" → `auth_codes` 테이블 선택
2. "Insert row" 클릭
3. JSON 데이터 복사하여 붙여넣기

#### 방법 2: Python 스크립트 사용 (추천)
```python
import json
from supabase import create_client, Client

# Supabase 클라이언트 설정
url = "https://xxxxxxxxxxxxx.supabase.co"
key = "your-anon-key"
supabase: Client = create_client(url, key)

# 인증 코드 데이터 로드
with open('auth_codes.json', 'r') as f:
    auth_codes = json.load(f)

# 데이터 업로드
for email, data in auth_codes.items():
    supabase.table('auth_codes').insert({
        'email': email,
        'code': data['code'],
        'expires_at': data['expires_at']
    }).execute()
```

---

## 6. 테스트 및 검증

### 6-1. 로컬 테스트
1. Live Server로 `index.html` 실행
2. 인증 페이지 표시 확인
3. 테스트 이메일과 코드로 인증 시도

### 6-2. 인증 테스트
```
이메일: test1@example.com
코드: ABC123
```

### 6-3. 오류 상황 테스트
- 잘못된 이메일 형식
- 잘못된 인증 코드
- 만료된 인증 코드
- 최대 시도 횟수 초과

---

## 🔧 문제 해결

### 일반적인 오류

#### 1. Supabase 연결 오류
```
Error: Invalid API key
```
**해결**: API 키가 올바르게 설정되었는지 확인

#### 2. 테이블이 존재하지 않음
```
Error: relation "auth_codes" does not exist
```
**해결**: `supabase_schema.sql` 실행 확인

#### 3. CORS 오류
```
Error: CORS policy
```
**해결**: Supabase 프로젝트 설정에서 도메인 추가

### 디버깅 팁

1. **브라우저 콘솔** 확인
2. **Network 탭**에서 API 요청/응답 확인
3. **Supabase Logs** 확인
4. **데이터베이스 직접 조회**

---

## 📞 지원

문제가 발생하면 다음을 확인하세요:

1. **Python 버전**: 3.7 이상
2. **Supabase 프로젝트**: 활성 상태
3. **API 키**: 올바른 권한 설정
4. **데이터베이스**: 테이블 생성 완료
5. **네트워크**: 인터넷 연결 상태

---

## 🎯 다음 단계

메일 인증 시스템 설정이 완료되면:

1. **Vercel 배포** 진행
2. **도메인 설정** (선택사항)
3. **모니터링 및 로그** 설정
4. **백업 및 복구** 전략 수립

---

**🎉 축하합니다! 메일 인증 시스템 설정이 완료되었습니다.**
