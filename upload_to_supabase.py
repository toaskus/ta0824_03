#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TA 교류분석 진단 시스템 - Supabase 인증 코드 업로드
Python으로 생성된 인증 코드를 Supabase 데이터베이스에 업로드합니다.
"""

import json
import os
from datetime import datetime
import requests

class SupabaseUploader:
    def __init__(self):
        # Supabase 설정
        self.supabase_url = "https://nqezvrlmxmkwmytxqkic.supabase.co"
        self.supabase_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xZXp2cmxteG1rd215dHhxa2ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwMjI4MDksImV4cCI6MjA3MTU5ODgwOX0.rmJW2mg4cdm8aOTiuBkilFhbdBi_w4vwBL31hMbbKNI"
        
        # API 헤더
        self.headers = {
            "apikey": self.supabase_key,
            "Authorization": f"Bearer {self.supabase_key}",
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
        }
        
    def load_auth_codes(self, filename="auth_codes.json"):
        """JSON 파일에서 인증 코드 로드"""
        try:
            with open(filename, 'r', encoding='utf-8') as file:
                return json.load(file)
        except FileNotFoundError:
            print(f"❌ {filename} 파일을 찾을 수 없습니다.")
            print("먼저 'python generate_auth_codes.py'를 실행하여 인증 코드를 생성하세요.")
            return None
        except json.JSONDecodeError as e:
            print(f"❌ JSON 파일 형식 오류: {e}")
            return None
    
    def upload_auth_codes(self, auth_codes):
        """인증 코드를 Supabase에 업로드 (기존 데이터 덮어쓰기)"""
        if not auth_codes:
            print("업로드할 인증 코드가 없습니다.")
            return False
            
        print(f"📤 총 {len(auth_codes)}개의 인증 코드를 Supabase에 업로드합니다...")
        print("⚠️  기존 데이터는 덮어쓰기됩니다.")
        
        success_count = 0
        error_count = 0
        
        for email, data in auth_codes.items():
            try:
                # 먼저 기존 데이터 삭제 (이메일 기준)
                delete_response = requests.delete(
                    f"{self.supabase_url}/rest/v1/auth_codes?email=eq.{email}",
                    headers=self.headers
                )
                
                # 새로운 데이터 삽입
                response = requests.post(
                    f"{self.supabase_url}/rest/v1/auth_codes",
                    headers=self.headers,
                    json={
                        "email": email,
                        "code": data["code"],
                        "expires_at": data["expires_at"],
                        "attempts": data["attempts"],
                        "max_attempts": data["max_attempts"],
                        "is_verified": data["is_verified"]
                    }
                )
                
                if response.status_code == 201:
                    print(f"✅ {email}: {data['code']} 업로드 성공")
                    success_count += 1
                else:
                    print(f"❌ {email}: 업로드 실패 - {response.status_code}")
                    print(f"   응답: {response.text}")
                    error_count += 1
                    
            except Exception as e:
                print(f"❌ {email}: 업로드 중 오류 - {e}")
                error_count += 1
        
        print(f"\n📊 업로드 결과:")
        print(f"   성공: {success_count}개")
        print(f"   실패: {error_count}개")
        
        return error_count == 0
    
    def verify_upload(self):
        """업로드된 데이터 확인"""
        try:
            response = requests.get(
                f"{self.supabase_url}/rest/v1/auth_codes?select=*",
                headers=self.headers
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"\n🔍 Supabase에서 {len(data)}개의 인증 코드를 확인했습니다.")
                
                # 최근 5개 표시
                print("\n📋 최근 업로드된 인증 코드:")
                for item in data[-5:]:
                    print(f"   {item['email']}: {item['code']} (만료: {item['expires_at'][:19]})")
                    
                return True
            else:
                print(f"❌ 데이터 확인 실패: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ 데이터 확인 중 오류: {e}")
            return False
    
    def cleanup_old_codes(self):
        """만료된 인증 코드 정리"""
        try:
            # 현재 시간보다 이전에 만료된 코드 삭제
            now = datetime.now().isoformat()
            
            response = requests.delete(
                f"{self.supabase_url}/rest/v1/auth_codes?expires_at=lt.{now}&is_verified=eq.false",
                headers=self.headers
            )
            
            if response.status_code == 200:
                print(f"🧹 만료된 인증 코드 정리 완료")
                return True
            else:
                print(f"❌ 정리 실패: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ 정리 중 오류: {e}")
            return False

def main():
    """메인 실행 함수"""
    print("🚀 TA 교류분석 진단 시스템 - Supabase 인증 코드 업로드")
    print("="*60)
    
    # 업로더 초기화
    uploader = SupabaseUploader()
    
    # 1. 인증 코드 로드
    print("📂 인증 코드 파일 로드 중...")
    auth_codes = uploader.load_auth_codes()
    
    if not auth_codes:
        return
    
    # 2. Supabase에 업로드
    print("\n📤 Supabase 업로드 시작...")
    success = uploader.upload_auth_codes(auth_codes)
    
    if success:
        print("\n✅ 모든 인증 코드가 성공적으로 업로드되었습니다!")
        
        # 3. 업로드 확인
        print("\n🔍 업로드 결과 확인 중...")
        uploader.verify_upload()
        
        # 4. 만료된 코드 정리 (선택사항)
        print("\n🧹 만료된 인증 코드 정리 중...")
        uploader.cleanup_old_codes()
        
        print("\n🎉 Supabase 연동이 완료되었습니다!")
        print("이제 웹 애플리케이션에서 인증 기능을 테스트할 수 있습니다.")
        
    else:
        print("\n❌ 일부 인증 코드 업로드에 실패했습니다.")
        print("오류 내용을 확인하고 다시 시도하세요.")

if __name__ == "__main__":
    main()
