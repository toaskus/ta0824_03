#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TA 교류분석 진단 시스템 - 배치 인증 코드 생성기
사용자가 원하는 이메일 주소들을 한 번에 입력하여 배치로 인증 코드를 생성합니다.
"""

import json
import random
import string
from datetime import datetime, timedelta
import csv

class BatchAuthCodeGenerator:
    def __init__(self):
        self.auth_codes = {}
        
    def generate_random_code(self):
        """6자리 대문자+숫자 조합 코드 생성"""
        digits = ''.join(random.choices(string.digits, k=4))  # 숫자 4개
        letters = ''.join(random.choices(string.ascii_uppercase, k=2))  # 대문자 2개
        code = list(digits + letters)
        random.shuffle(code)  # 섞어서 배치
        return ''.join(code)
    
    def generate_secure_code(self):
        """보안 강화된 6자리 코드 생성 (숫자 + 대문자)"""
        digits = ''.join(random.choices(string.digits, k=4))
        letters = ''.join(random.choices(string.ascii_uppercase, k=2))
        code = list(digits + letters)
        random.shuffle(code)
        return ''.join(code)
    
    def generate_auth_codes_for_emails(self, emails, code_type="random"):
        """여러 이메일에 대한 인증 코드 생성"""
        print(f"🔐 {len(emails)}개의 이메일에 대한 인증 코드를 생성합니다...")
        
        for i, email in enumerate(emails, 1):
            if code_type == "secure":
                code = self.generate_secure_code()
            else:
                code = self.generate_random_code()
                
            # 만료 시간 설정 (24시간 후)
            expires_at = (datetime.now() + timedelta(hours=24)).isoformat()
            
            auth_data = {
                "code": code,
                "created_at": datetime.now().isoformat(),
                "expires_at": expires_at,
                "attempts": 0,
                "max_attempts": 5,
                "is_verified": False,
                "verified_at": None
            }
            
            self.auth_codes[email] = auth_data
            print(f"{i:2d}. {email:<30} | {code}")
        
        print(f"\n✅ 총 {len(emails)}개의 인증 코드가 생성되었습니다!")
    
    def save_to_json(self, filename="auth_codes.json"):
        """인증 코드를 JSON 파일로 저장"""
        try:
            with open(filename, 'w', encoding='utf-8') as file:
                json.dump(self.auth_codes, file, ensure_ascii=False, indent=2)
            print(f"✅ 인증 코드가 {filename}에 저장되었습니다.")
            return True
        except Exception as e:
            print(f"❌ JSON 저장 중 오류: {e}")
            return False
    
    def save_to_csv(self, filename="auth_codes.csv"):
        """인증 코드를 CSV 파일로 저장"""
        try:
            with open(filename, 'w', newline='', encoding='utf-8') as file:
                writer = csv.writer(file)
                # 헤더 작성
                writer.writerow(['Email', 'Code', 'Created At', 'Expires At', 'Attempts', 'Max Attempts', 'Is Verified'])
                
                # 데이터 작성
                for email, data in self.auth_codes.items():
                    writer.writerow([
                        email,
                        data['code'],
                        data['created_at'],
                        data['expires_at'],
                        data['attempts'],
                        data['max_attempts'],
                        data['is_verified']
                    ])
            
            print(f"✅ 인증 코드가 {filename}에 저장되었습니다.")
            return True
        except Exception as e:
            print(f"❌ CSV 저장 중 오류: {e}")
            return False
    
    def display_summary(self):
        """생성된 인증 코드 요약 표시"""
        if not self.auth_codes:
            print("📭 아직 생성된 인증 코드가 없습니다.")
            return
            
        print(f"\n📊 생성된 인증 코드 요약")
        print("="*60)
        print(f"총 생성된 코드 수: {len(self.auth_codes)}개")
        print(f"생성 시간: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("\n📋 인증 코드 목록:")
        
        for i, (email, data) in enumerate(self.auth_codes.items(), 1):
            expires_time = datetime.fromisoformat(data['expires_at']).strftime('%m-%d %H:%M')
            print(f"{i:2d}. {email:<30} | {data['code']} | 만료: {expires_time}")
    
    def batch_generation(self):
        """배치로 인증 코드 생성"""
        print("🚀 TA 교류분석 진단 시스템 - 배치 인증 코드 생성기")
        print("="*60)
        print("원하는 이메일 주소들을 입력하여 한 번에 인증 코드를 생성합니다.")
        print("이메일 주소 입력이 끝나면 빈 줄을 입력하세요.\n")
        
        emails = []
        
        # 이메일 주소 입력 받기
        while True:
            email = input(f"📧 이메일 주소 {len(emails)+1} (빈 줄 입력 시 종료): ").strip()
            
            if not email:
                break
                
            # 간단한 이메일 형식 검증
            if '@' not in email or '.' not in email:
                print("❌ 올바른 이메일 형식이 아닙니다. 다시 입력해주세요.")
                continue
            
            # 중복 확인
            if email in emails:
                print("❌ 이미 입력된 이메일 주소입니다. 다시 입력해주세요.")
                continue
                
            emails.append(email)
            print(f"✅ {email} 추가됨")
        
        if not emails:
            print("❌ 입력된 이메일 주소가 없습니다.")
            return
        
        # 코드 타입 선택
        print(f"\n🔐 인증 코드 타입을 선택하세요:")
        print("1. 숫자만 (6자리) - 기본")
        print("2. 숫자+문자 (6자리) - 보안 강화")
        
        choice = input("선택 (1 또는 2, 기본값: 1): ").strip()
        code_type = "secure" if choice == "2" else "random"
        
        # 인증 코드 생성
        self.generate_auth_codes_for_emails(emails, code_type)
        
        # 요약 표시
        self.display_summary()
        
        # 저장
        print(f"\n💾 인증 코드를 파일로 저장합니다...")
        self.save_to_json()
        self.save_to_csv()
        
        print(f"\n🎉 모든 작업이 완료되었습니다!")
        print("이제 'python upload_to_supabase.py'를 실행하여 Supabase에 업로드할 수 있습니다.")

def main():
    """메인 실행 함수"""
    generator = BatchAuthCodeGenerator()
    generator.batch_generation()

if __name__ == "__main__":
    main()
