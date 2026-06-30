'use client'
// 유튜브 링크를 입력받아 등록하는 모달 폼 컴포넌트
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { submitVideo } from '@/app/actions'

export default function SubmitForm() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setPending(true)
    setError('')
    try {
      const result = await submitVideo(url)
      if (result.ok) {
        setUrl('')
        setOpen(false)
        router.refresh()
      } else {
        setError(result.error)
      }
    } catch {
      setError('등록 처리 중 오류가 발생했습니다.')
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
      >
        영상 등록
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 flex items-center justify-center bg-black/40"
        >
          <form
            onSubmit={handleSubmit}
            className="flex w-80 flex-col gap-3 rounded bg-white p-6 shadow-lg"
          >
            <label htmlFor="url" className="font-semibold">
              유튜브 링크
            </label>
            <input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtu.be/..."
              className="rounded border px-2 py-1"
            />
            {error && (
              <p role="alert" className="text-sm text-red-500">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded px-3 py-1 hover:bg-gray-100"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700 disabled:opacity-50"
              >
                등록
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
