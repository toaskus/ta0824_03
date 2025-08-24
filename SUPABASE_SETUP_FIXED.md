# 🗄️ Supabase 데이터베이스 스키마 생성 가이드 (수정된 버전)

## 📋 개요
TA 교류분석 진단 시스템을 위한 Supabase 데이터베이스 스키마를 단계별로 생성합니다.
**외래키 제약조건 문제를 해결한 버전입니다.**

## 🚀 단계별 실행 방법

### **1단계: 기본 테이블 생성** ✅
1. Supabase 프로젝트 대시보드 접속
2. **SQL Editor** 메뉴 클릭
3. **New Query** 버튼 클릭
4. `supabase_schema_step1.sql` 파일 내용을 복사하여 붙여넣기
5. **Run** 버튼 클릭

**예상 결과**: `auth_codes 테이블이 성공적으로 생성되었습니다.`

### **2단계: 진단 결과 테이블 생성** 🔧 (수정된 버전)
1단계가 성공한 후:
1. **New Query** 버튼 클릭
2. `supabase_schema_step2_fixed.sql` 파일 내용을 복사하여 붙여넣기
3. **Run** 버튼 클릭

**예상 결과**: `diagnosis_results 테이블이 성공적으로 생성되었습니다.`

### **3단계: 세션 테이블 및 유틸리티 함수 생성** 🔧 (수정된 버전)
1단계와 2단계가 성공한 후:
1. **New Query** 버튼 클릭
2. `supabase_schema_step3_fixed.sql` 파일 내용을 복사하여 붙여넣기
3. **Run** 버튼 클릭

**예상 결과**: `user_sessions 테이블과 유틸리티 함수가 성공적으로 생성되었습니다.`

## 🔍 수정된 테이블 구조

### **auth_codes 테이블** (변경 없음)
- `id`: 고유 식별자 (UUID)
- `email`: 사용자 이메일 주소
- `code`: 6자리 인증 코드
- `created_at`: 생성 시간
- `expires_at`: 만료 시간 (24시간 후)
- `attempts`: 시도 횟수
- `max_attempts`: 최대 시도 횟수 (기본값: 5)
- `is_verified`: 인증 완료 여부
- `verified_at`: 인증 완료 시간

### **diagnosis_results 테이블** (외래키 제약조건 제거)
- `id`: 고유 식별자 (UUID)
- `email`: 사용자 이메일 주소
- `energy_types`: 에너지 유형별 점수 (JSON)
- `max_type`: 가장 높은 에너지 유형
- `min_type`: 가장 낮은 에너지 유형
- `gpt_advice`: GPT 조언 내용
- `created_at`: 생성 시간

### **user_sessions 테이블** (외래키 제약조건 제거)
- `id`: 고유 식별자 (UUID)
- `email`: 사용자 이메일 주소
- `session_token`: 세션 토큰
- `created_at`: 생성 시간
- `expires_at`: 만료 시간
- `is_active`: 활성 상태

## ⚠️ 수정 사항

### **외래키 제약조건 제거 이유**
1. **실용성**: 이메일 주소는 일반적으로 고유함
2. **단순성**: 복잡한 제약조건 없이 테이블 생성 가능
3. **유연성**: 인증 코드와 진단 결과를 독립적으로 관리

### **데이터 무결성 보장**
- 애플리케이션 레벨에서 이메일 유효성 검증
- 인증 코드 검증 시 `auth_codes` 테이블 조회
- 진단 결과 저장 시 이메일 형식 검증

## 🧪 테스트

스키마 생성 완료 후:
1. **Table Editor**에서 테이블 구조 확인
2. **API**에서 테이블 접근 가능 여부 확인
3. **RLS 정책**이 올바르게 적용되었는지 확인

## 🔗 다음 단계

스키마 생성 완료 후:
1. `python upload_to_supabase.py` 실행하여 인증 코드 업로드
2. 웹 애플리케이션에서 인증 기능 테스트
3. 진단 결과 저장 기능 테스트

## 🚨 문제 해결

### **외래키 오류 발생 시**
- `supabase_schema_step2_fixed.sql` 사용
- `supabase_schema_step3_fixed.sql` 사용
- 외래키 제약조건이 제거된 버전으로 실행

---

**이제 수정된 스키마로 다시 시도해보세요!** 🚀
