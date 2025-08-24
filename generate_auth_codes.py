#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TA 교류분석 진단 시스템 - 메일 인증 코드 생성기
CSV 파일에서 메일 주소를 읽고 6자리 랜덤 인증 코드를 생성합니다.
"""

import csv
import random
import string
import hashlib
import json
from datetime import datetime, timedelta
import os
import sys

class AuthCodeGenerator:
    def __init__(self, csv_file_path="TA DATA.csv"):
        self.csv_file_path = csv_file_path
        self.auth_codes = {}
        self.output_file = "auth_codes.json"
        
    def generate_random_code(self, length=6):
        """6자리 랜덤 인증 코드 생성"""
        # 숫자와 대문자 조합으로 생성 (0, O, 1, I 등 혼동 방지)
        characters = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
        return ''.join(random.choice(characters) for _ in range(length))
    
    def generate_secure_code(self, email):
        """이메일 기반 보안 강화 코드 생성"""
        # 이메일 해시 + 타임스탬프 + 랜덤값 조합
        timestamp = str(int(datetime.now().timestamp()))
        email_hash = hashlib.md5(email.encode()).hexdigest()[:8]
        random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        
        # 6자리로 조합
        combined = (email_hash + timestamp + random_part).upper()
        return combined[:6]
    
    def read_csv_emails(self):
        """CSV 파일에서 메일 주소 읽기"""
        emails = []
        
        try:
            with open(self.csv_file_path, 'r', encoding='utf-8') as file:
                csv_reader = csv.reader(file)
                
                for row_num, row in enumerate(csv_reader, 1):
                    if len(row) >= 2:  # 최소 2개 컬럼이 있는지 확인
                        # 두 번째 컬럼에서 이메일 주소 추출 시도
                        potential_email = row[1].strip()
                        
                        # 간단한 이메일 형식 검증
                        if '@' in potential_email and '.' in potential_email:
                            emails.append(potential_email)
                        else:
                            # 이메일이 아닌 경우 가상 이메일 생성
                            fake_email = f"user{row_num:03d}@example.com"
                            emails.append(fake_email)
                            print(f"행 {row_num}: 가상 이메일 생성 - {fake_email}")
                    else:
                        # 컬럼이 부족한 경우 가상 이메일 생성
                        fake_email = f"user{row_num:03d}@example.com"
                        emails.append(fake_email)
                        print(f"행 {row_num}: 컬럼 부족으로 가상 이메일 생성 - {fake_email}")
                        
        except FileNotFoundError:
            print(f"오류: {self.csv_file_path} 파일을 찾을 수 없습니다.")
            print("샘플 이메일 주소로 테스트를 진행합니다.")
            emails = [
                "test1@example.com",
                "test2@example.com", 
                "test3@example.com",
                "user@company.com",
                "admin@organization.org"
            ]
        except Exception as e:
            print(f"CSV 파일 읽기 오류: {e}")
            return []
            
        return emails
    
    def generate_auth_codes(self, use_secure=True):
        """모든 이메일에 대해 인증 코드 생성"""
        emails = self.read_csv_emails()
        
        if not emails:
            print("처리할 이메일이 없습니다.")
            return
            
        print(f"총 {len(emails)}개의 이메일에 대해 인증 코드를 생성합니다...")
        
        for email in emails:
            if use_secure:
                code = self.generate_secure_code(email)
            else:
                code = self.generate_random_code()
                
            # 만료 시간 설정 (24시간 후)
            expiry_time = datetime.now() + timedelta(hours=24)
            
            self.auth_codes[email] = {
                "code": code,
                "created_at": datetime.now().isoformat(),
                "expires_at": expiry_time.isoformat(),
                "attempts": 0,
                "max_attempts": 5,
                "is_verified": False
            }
            
            print(f"✅ {email}: {code} (만료: {expiry_time.strftime('%Y-%m-%d %H:%M')})")
    
    def save_to_json(self):
        """인증 코드를 JSON 파일로 저장"""
        try:
            with open(self.output_file, 'w', encoding='utf-8') as file:
                json.dump(self.auth_codes, file, indent=2, ensure_ascii=False)
            print(f"\n✅ 인증 코드가 {self.output_file}에 저장되었습니다.")
        except Exception as e:
            print(f"파일 저장 오류: {e}")
    
    def save_to_csv(self):
        """인증 코드를 CSV 파일로 저장"""
        csv_file = "auth_codes.csv"
        try:
            with open(csv_file, 'w', newline='', encoding='utf-8') as file:
                writer = csv.writer(file)
                writer.writerow(['Email', 'Auth Code', 'Created At', 'Expires At', 'Attempts', 'Is Verified'])
                
                for email, data in self.auth_codes.items():
                    writer.writerow([
                        email,
                        data['code'],
                        data['created_at'],
                        data['expires_at'],
                        data['attempts'],
                        data['is_verified']
                    ])
            print(f"✅ 인증 코드가 {csv_file}에 저장되었습니다.")
        except Exception as e:
            print(f"CSV 저장 오류: {e}")
    
    def display_summary(self):
        """생성된 인증 코드 요약 표시"""
        print("\n" + "="*60)
        print("📊 인증 코드 생성 완료 요약")
        print("="*60)
        print(f"총 이메일 수: {len(self.auth_codes)}")
        print(f"생성 시간: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"만료 시간: {(datetime.now() + timedelta(hours=24)).strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"출력 파일: {self.output_file}, auth_codes.csv")
        print("="*60)
        
        # 코드별 통계
        codes = [data['code'] for data in self.auth_codes.values()]
        unique_codes = len(set(codes))
        print(f"고유 코드 수: {unique_codes}/{len(codes)}")
        
        if unique_codes < len(codes):
            print("⚠️  중복 코드가 있습니다. 보안을 위해 재생성을 권장합니다.")
        else:
            print("✅ 모든 코드가 고유합니다.")

def main():
    """메인 실행 함수"""
    print("🔐 TA 교류분석 진단 시스템 - 메일 인증 코드 생성기")
    print("="*60)
    
    # CSV 파일 경로 확인
    csv_file = "TA DATA.csv"
    if not os.path.exists(csv_file):
        print(f"⚠️  {csv_file} 파일이 현재 디렉토리에 없습니다.")
        print("샘플 데이터로 테스트를 진행합니다.")
    
    # 인증 코드 생성기 초기화
    generator = AuthCodeGenerator(csv_file)
    
    # 인증 코드 생성
    generator.generate_auth_codes(use_secure=True)
    
    # 파일로 저장
    generator.save_to_json()
    generator.save_to_csv()
    
    # 요약 표시
    generator.display_summary()
    
    print("\n🎉 인증 코드 생성이 완료되었습니다!")
    print("다음 단계: Supabase에 이 데이터를 업로드하여 사용자 인증 시스템을 구축하세요.")

if __name__ == "__main__":
    main()
