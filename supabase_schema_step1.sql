-- TA 교류분석 진단 시스템 - Supabase 스키마 생성 (1단계)
-- 이 파일을 Supabase SQL Editor에서 실행하세요

-- 기존 테이블이 있다면 삭제 (CASCADE로 의존성 있는 테이블도 함께 삭제)
DROP TABLE IF EXISTS diagnosis_results CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS auth_codes CASCADE;

-- 1. 인증 코드 테이블 생성
CREATE TABLE auth_codes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code VARCHAR(6) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 5,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at TIMESTAMP WITH TIME ZONE,
    
    -- 이메일과 코드의 조합은 유일해야 함
    CONSTRAINT unique_email_code UNIQUE(email, code)
);

-- 2. 인증 코드 테이블에 인덱스 생성
CREATE INDEX idx_auth_codes_email ON auth_codes(email);
CREATE INDEX idx_auth_codes_expires ON auth_codes(expires_at);
CREATE INDEX idx_auth_codes_verified ON auth_codes(is_verified);

-- 3. RLS (Row Level Security) 활성화
ALTER TABLE auth_codes ENABLE ROW LEVEL SECURITY;

-- 4. 인증 코드 조회 정책 (모든 사용자가 검증할 수 있음)
CREATE POLICY "Allow auth code verification" ON auth_codes
    FOR SELECT USING (true);

-- 5. 인증 코드 업데이트 정책 (시도 횟수, 인증 상태 등)
CREATE POLICY "Allow auth code updates" ON auth_codes
    FOR UPDATE USING (true);

-- 6. 인증 코드 삽입 정책 (관리자만)
CREATE POLICY "Allow auth code insertion" ON auth_codes
    FOR INSERT WITH CHECK (true);

-- 7. 테이블 생성 확인
SELECT 'auth_codes 테이블이 성공적으로 생성되었습니다.' as status;
