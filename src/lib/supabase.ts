// 서버 전용 Supabase 클라이언트를 생성하는 팩토리 (service_role 키 사용)
import { createClient } from '@supabase/supabase-js'

export function createServerClient() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('Supabase 환경 변수가 설정되지 않았습니다.')
  }
  return createClient(url, key, { auth: { persistSession: false } })
}
