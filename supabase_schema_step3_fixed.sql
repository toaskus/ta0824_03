-- TA 교류분석 진단 시스템 - Supabase 스키마 생성 (3단계) - 수정된 버전
-- 1단계와 2단계를 성공적으로 실행한 후 이 파일을 실행하세요

-- 1. 사용자 세션 테이블 생성 (외래키 제약조건 제거)
CREATE TABLE user_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    session_token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
    
    -- 외래키 제약조건 제거: 이메일 주소는 일반적으로 고유함
    -- CONSTRAINT fk_session_email FOREIGN KEY (email) REFERENCES auth_codes(email)
);

-- 2. 사용자 세션 테이블에 인덱스 생성
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_email ON user_sessions(email);
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at);

-- 3. RLS (Row Level Security) 활성화
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- 4. 세션 관리 정책
CREATE POLICY "Allow session management" ON user_sessions
    FOR ALL USING (true);

-- 5. 유틸리티 함수 생성: 만료된 인증 코드 정리
CREATE OR REPLACE FUNCTION cleanup_expired_auth_codes()
RETURNS void AS $$
BEGIN
    DELETE FROM auth_codes 
    WHERE expires_at < NOW() 
    AND is_verified = FALSE;
    
    RAISE NOTICE '만료된 인증 코드가 정리되었습니다.';
END;
$$ LANGUAGE plpgsql;

-- 6. 유틸리티 함수 생성: 인증 코드 재생성
CREATE OR REPLACE FUNCTION regenerate_auth_code(user_email VARCHAR)
RETURNS VARCHAR AS $$
DECLARE
    new_code VARCHAR(6);
    existing_code RECORD;
BEGIN
    -- 기존 코드가 있는지 확인
    SELECT * INTO existing_code FROM auth_codes 
    WHERE email = user_email AND is_verified = FALSE;
    
    IF existing_code IS NOT NULL THEN
        -- 기존 코드 삭제
        DELETE FROM auth_codes WHERE email = user_email AND is_verified = FALSE;
    END IF;
    
    -- 새로운 6자리 코드 생성
    new_code := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
    
    -- 새 코드 삽입
    INSERT INTO auth_codes (email, code, expires_at)
    VALUES (user_email, new_code, NOW() + INTERVAL '24 hours');
    
    RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- 7. 테이블 생성 확인
SELECT 'user_sessions 테이블과 유틸리티 함수가 성공적으로 생성되었습니다.' as status;
