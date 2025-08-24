#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Supabase 데이터베이스 상태 확인 스크립트
현재 저장된 인증 코드들을 확인합니다.
"""

import requests
import json

def check_supabase_data():
    """Supabase 데이터베이스 상태 확인"""
    
    # Supabase 설정
    supabase_url = "https://nqezvrlmxmkwmytxqkic.supabase.co"
    supabase_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xZXp2cmxteG1rd215dHhxa2ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwMjI4MDksImV4cCI6MjA3MTU5ODgwOX0.rmJW2mg4cdm8aOTiuBkilFhbdBi_w4vwBL31hMbbKNI"
    
    # API 헤더
    headers = {
        "apikey": supabase_key,
        "Authorization": f"Bearer {supabase_key}",
        "Content-Type": "application/json"
    }
    
    print("🔍 Supabase 데이터베이스 상태 확인")
    print("="*50)
    
    try:
        # 1. auth_codes 테이블 데이터 확인
        print("1. auth_codes 테이블 확인 중...")
        response = requests.get(
            f"{supabase_url}/rest/v1/auth_codes?select=*",
            headers=headers
        )
        
        if response.status_code == 200:
            auth_codes = response.json()
            print(f"✅ auth_codes 테이블: {len(auth_codes)}개 레코드")
            
            if auth_codes:
                print("\n📋 저장된 인증 코드:")
                for i, code in enumerate(auth_codes, 1):
                    print(f"   {i}. {code['email']} | {code['code']} | 만료: {code['expires_at'][:19]}")
            else:
                print("   ❌ 인증 코드가 없습니다.")
        else:
            print(f"❌ auth_codes 테이블 조회 실패: {response.status_code}")
            print(f"   응답: {response.text}")
        
        # 2. 테이블 구조 확인
        print("\n2. 테이블 구조 확인 중...")
        response = requests.get(
            f"{supabase_url}/rest/v1/auth_codes?select=*&limit=1",
            headers=headers
        )
        
        if response.status_code == 200:
            print("✅ auth_codes 테이블 접근 가능")
        else:
            print(f"❌ auth_codes 테이블 접근 실패: {response.status_code}")
        
        # 3. 특정 이메일로 검색 테스트
        print("\n3. 특정 이메일 검색 테스트...")
        test_email = "mission7777@hanmail.net"
        response = requests.get(
            f"{supabase_url}/rest/v1/auth_codes?email=eq.{test_email}",
            headers=headers
        )
        
        if response.status_code == 200:
            results = response.json()
            print(f"✅ '{test_email}' 검색 결과: {len(results)}개")
            if results:
                for result in results:
                    print(f"   코드: {result['code']}, 만료: {result['expires_at'][:19]}")
            else:
                print(f"   ❌ '{test_email}'에 대한 인증 코드가 없습니다.")
        else:
            print(f"❌ 이메일 검색 실패: {response.status_code}")
        
    except Exception as e:
        print(f"❌ 오류 발생: {e}")
    
    print("\n" + "="*50)
    print("검사 완료")

if __name__ == "__main__":
    check_supabase_data()
