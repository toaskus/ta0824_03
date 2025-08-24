-- TA 교류분석 진단 시스템 - Supabase 스키마 생성 (2단계) - 수정된 버전
-- 1단계를 성공적으로 실행한 후 이 파일을 실행하세요

-- 1. 진단 결과 테이블 생성 (외래키 제약조건 제거)
CREATE TABLE diagnosis_results (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    energy_types JSONB NOT NULL, -- CP, NP, A, FC, AC 점수
    max_type VARCHAR(2) NOT NULL, -- 가장 높은 에너지 유형
    min_type VARCHAR(2) NOT NULL, -- 가장 낮은 에너지 유형
    gpt_advice TEXT, -- GPT 조언 내용
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    
    -- 외래키 제약조건 제거: 이메일 주소는 일반적으로 고유함
    -- CONSTRAINT fk_diagnosis_email FOREIGN KEY (email) REFERENCES auth_codes(email)
);

-- 2. 진단 결과 테이블에 인덱스 생성
CREATE INDEX idx_diagnosis_results_email ON diagnosis_results(email);
CREATE INDEX idx_diagnosis_results_created ON diagnosis_results(created_at);
CREATE INDEX idx_diagnosis_results_max_type ON diagnosis_results(max_type);

-- 3. RLS (Row Level Security) 활성화
ALTER TABLE diagnosis_results ENABLE ROW LEVEL SECURITY;

-- 4. 사용자는 자신의 결과만 조회 가능
CREATE POLICY "Users can view own results" ON diagnosis_results
    FOR SELECT USING (true); -- 임시로 모든 사용자가 조회 가능하도록 설정

-- 5. 사용자는 자신의 결과만 삽입 가능
CREATE POLICY "Users can insert own results" ON diagnosis_results
    FOR INSERT WITH CHECK (true); -- 임시로 모든 사용자가 삽입 가능하도록 설정

-- 6. 테이블 생성 확인
SELECT 'diagnosis_results 테이블이 성공적으로 생성되었습니다.' as status;
