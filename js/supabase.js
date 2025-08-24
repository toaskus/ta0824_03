// Supabase Client Configuration
const supabaseUrl = 'https://nqezvrlmxmkwmytxqkic.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xZXp2cmxteG1rd215dHhxa2ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwMjI4MDksImV4cCI6MjA3MTU5ODgwOX0.rmJW2mg4cdm8aOTiuBkilFhbdBi_w4vwBL31hMbbKNI';

// Supabase CDN 로드 확인
if (typeof supabase === 'undefined') {
    console.error('❌ Supabase CDN이 로드되지 않았습니다. HTML에서 Supabase 스크립트를 확인해주세요.');
    throw new Error('Supabase CDN이 로드되지 않았습니다.');
}

console.log('✅ Supabase CDN 로드됨:', typeof supabase);

// Supabase 클라이언트 초기화
const supabaseClient = supabase.createClient(supabaseUrl, supabaseAnonKey);
console.log('✅ Supabase 클라이언트 초기화됨:', supabaseClient);

// 인증 관련 함수들
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.authCodes = new Map();
        this.supabaseClient = supabaseClient;
    }

    // 인증 코드 검증
    async verifyAuthCode(email, code) {
        try {
            console.log('🔍 인증 코드 검증 시작:', { email, code });
            console.log('🔑 Supabase 설정:', { url: supabaseUrl, key: supabaseAnonKey.substring(0, 20) + '...' });
            
            // Supabase에서 인증 코드 조회
            console.log('📡 Supabase API 호출 중...');
            const { data, error } = await supabaseClient
                .from('auth_codes')
                .select('*')
                .eq('email', email)
                .eq('code', code)
                .single();

            console.log('📡 API 응답:', { data, error });

            if (error) {
                console.error('인증 코드 조회 오류:', error);
                return { success: false, message: '인증 코드를 찾을 수 없습니다.' };
            }

            if (!data) {
                console.log('❌ 데이터가 없음');
                return { success: false, message: '잘못된 인증 코드입니다.' };
            }

            console.log('✅ 데이터 조회 성공:', data);

            // 만료 시간 확인
            const now = new Date();
            const expiresAt = new Date(data.expires_at);
            
            console.log('⏰ 시간 확인:', { now: now.toISOString(), expiresAt: expiresAt.toISOString() });
            
            if (now > expiresAt) {
                console.log('❌ 인증 코드 만료됨');
                return { success: false, message: '인증 코드가 만료되었습니다.' };
            }

            // 시도 횟수 확인
            if (data.attempts >= data.max_attempts) {
                console.log('❌ 최대 시도 횟수 초과');
                return { success: false, message: '최대 시도 횟수를 초과했습니다.' };
            }

            console.log('✅ 모든 검증 통과, 인증 성공');

            // 인증 성공 시 상태 업데이트
            await this.updateAuthCodeStatus(email, code, true);
            
            // 로컬 저장소에 인증 상태 저장
            localStorage.setItem('ta_auth_email', email);
            localStorage.setItem('ta_auth_verified', 'true');
            localStorage.setItem('ta_auth_timestamp', now.getTime().toString());

            return { 
                success: true, 
                message: '인증이 완료되었습니다.',
                user: { email: email }
            };

        } catch (error) {
            console.error('인증 코드 검증 오류:', error);
            console.error('오류 상세:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            return { success: false, message: '인증 중 오류가 발생했습니다.' };
        }
    }

    // 인증 코드 상태 업데이트
    async updateAuthCodeStatus(email, code, isVerified) {
        try {
            const { error } = await supabaseClient
                .from('auth_codes')
                .update({ 
                    is_verified: isVerified,
                    verified_at: new Date().toISOString()
                })
                .eq('email', email)
                .eq('code', code);

            if (error) {
                console.error('상태 업데이트 오류:', error);
            }
        } catch (error) {
            console.error('상태 업데이트 중 오류:', error);
        }
    }

    // 시도 횟수 증가
    async incrementAttempts(email, code) {
        try {
            // 먼저 현재 시도 횟수를 가져옴
            const { data: currentData, error: fetchError } = await supabaseClient
                .from('auth_codes')
                .select('attempts')
                .eq('email', email)
                .eq('code', code)
                .single();

            if (fetchError) {
                console.error('현재 시도 횟수 조회 오류:', fetchError);
                return;
            }

            // 시도 횟수를 1 증가시켜 업데이트
            const newAttempts = (currentData.attempts || 0) + 1;
            const { error } = await supabaseClient
                .from('auth_codes')
                .update({ 
                    attempts: newAttempts
                })
                .eq('email', email)
                .eq('code', code);

            if (error) {
                console.error('시도 횟수 업데이트 오류:', error);
            }
        } catch (error) {
            console.error('시도 횟수 업데이트 중 오류:', error);
        }
    }

    // 인증 상태 확인
    isAuthenticated() {
        const email = localStorage.getItem('ta_auth_email');
        const verified = localStorage.getItem('ta_auth_verified');
        const timestamp = localStorage.getItem('ta_auth_timestamp');
        
        if (!email || !verified || !timestamp) {
            return false;
        }

        // 24시간 만료 확인
        const now = new Date().getTime();
        const authTime = parseInt(timestamp);
        const expiryTime = authTime + (24 * 60 * 60 * 1000); // 24시간

        if (now > expiryTime) {
            this.logout();
            return false;
        }

        return true;
    }

    // 현재 사용자 정보 가져오기
    getCurrentUser() {
        if (!this.isAuthenticated()) {
            return null;
        }

        return {
            email: localStorage.getItem('ta_auth_email'),
            verifiedAt: localStorage.getItem('ta_auth_timestamp')
        };
    }

    // 로그아웃
    logout() {
        localStorage.removeItem('ta_auth_email');
        localStorage.removeItem('ta_auth_verified');
        localStorage.removeItem('ta_auth_timestamp');
        this.currentUser = null;
    }

    // 진단 결과 저장
    async saveDiagnosisResult(diagnosisData) {
        try {
            console.log('🔍 saveDiagnosisResult 호출됨:', { diagnosisData });
            
            // diagnosisData에서 필요한 필드들을 추출하여 테이블 스키마에 맞게 저장
            const { error } = await supabaseClient
                .from('diagnosis_results')
                .insert({
                    email: diagnosisData.email,
                    energy_types: diagnosisData.energy_types,
                    max_type: diagnosisData.max_type,
                    min_type: diagnosisData.min_type,
                    gpt_advice: diagnosisData.gpt_advice,
                    created_at: diagnosisData.created_at
                });

            if (error) {
                console.error('결과 저장 오류:', error);
                return { success: false, message: '결과 저장에 실패했습니다.' };
            }

            console.log('✅ 진단 결과 저장 성공');
            return { success: true, message: '결과가 저장되었습니다.' };
        } catch (error) {
            console.error('결과 저장 중 오류:', error);
            return { success: false, message: '결과 저장 중 오류가 발생했습니다.' };
        }
    }
}

// 전역 인증 관리자 인스턴스
const authManager = new AuthManager();

// 인증 상태 변경 이벤트
function onAuthStateChanged(callback) {
    // 로컬 스토리지 변경 감지
    window.addEventListener('storage', (e) => {
        if (e.key && e.key.startsWith('ta_auth_')) {
            callback(authManager.isAuthenticated());
        }
    });
    
    // 초기 상태 전달
    callback(authManager.isAuthenticated());
}

// 인증이 필요한 페이지 보호
function requireAuth() {
    if (!authManager.isAuthenticated()) {
        // 인증 페이지로 리다이렉트
        window.location.reload();
        return false;
    }
    return true;
}
