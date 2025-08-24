-- Supabase 기존 데이터 정리 스크립트
-- 이 파일을 Supabase SQL Editor에서 실행하세요

-- 1. 기존 테이블의 모든 데이터 삭제
DELETE FROM diagnosis_results;
DELETE FROM user_sessions;
DELETE FROM auth_codes;

-- 2. 시퀀스 초기화 (UUID는 자동 생성되므로 불필요)
-- ALTER SEQUENCE auth_codes_id_seq RESTART WITH 1;

-- 3. 삭제된 데이터 수 확인
SELECT 
    'auth_codes' as table_name,
    COUNT(*) as remaining_rows
FROM auth_codes
UNION ALL
SELECT 
    'diagnosis_results' as table_name,
    COUNT(*) as remaining_rows
FROM diagnosis_results
UNION ALL
SELECT 
    'user_sessions' as table_name,
    COUNT(*) as remaining_rows
FROM user_sessions;

-- 4. 정리 완료 메시지
SELECT '기존 데이터가 성공적으로 정리되었습니다.' as status;
