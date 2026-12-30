'use client'

import { useRef, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { SENIOR, SENIOR_NAME_MAX, formatPhone, isPhone } from '@/lib/senior-data'
import { useSenior } from './store'
import { BigButton } from './ui'
import { useKeepInputVisible } from './use-keep-input-visible'

type Field = 'name' | 'phone'

const ERRORS: Record<Field, string> = {
  name: '이름을 써 주세요',
  phone: '전화번호를 끝까지 써 주세요. 예: 010-0000-0000',
}

/** 등록할 시니어의 이름과 전화번호. 예시 값이 채워져 있어 고치지 않고 넘어가도 된다. */
export function SeniorForm({
  phoneLabel,
  submitLabel,
  onSubmit,
  children,
}: {
  phoneLabel: string
  submitLabel: string
  onSubmit: () => void
  children?: React.ReactNode
}) {
  const { state, actions } = useSenior()
  const [error, setError] = useState<Field | null>(null)
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null) }
  useKeepInputVisible()

  const submit = () => {
    const wrong = !state.senior.name.trim() ? 'name' : !isPhone(state.senior.phone) ? 'phone' : null
    setError(wrong)
    if (wrong) refs[wrong].current?.focus()
    else onSubmit()
  }

  const field = (key: Field, label: string, props: React.ComponentProps<'input'>) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={`senior-${key}`} className="text-xl font-bold">
        {label}
      </label>
      <input
        ref={refs[key]}
        id={`senior-${key}`}
        value={state.senior[key]}
        autoComplete="off"
        aria-invalid={error === key}
        aria-describedby={error === key ? `senior-${key}-error senior-note` : 'senior-note'}
        // 예시 값은 지우지 않고 바로 새로 쓸 수 있게 한꺼번에 고른다.
        onFocus={(e) => {
          if (e.target.value === SENIOR[key]) e.target.select()
        }}
        onChange={(e) => {
          setError(null)
          actions.setSenior({ [key]: e.target.value })
        }}
        className="min-h-14 w-full rounded-lg border-2 border-primary bg-card px-4 text-xl aria-invalid:border-destructive"
        {...props}
      />
      {error === key && (
        <p id={`senior-${key}-error`} role="alert" className="rounded-lg bg-error px-3 py-2 text-xl font-bold text-error-foreground">
          {ERRORS[key]}
        </p>
      )}
    </div>
  )

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="flex flex-col gap-4"
    >
      {field('name', '이름', { maxLength: SENIOR_NAME_MAX })}
      {field('phone', phoneLabel, {
        type: 'tel',
        inputMode: 'tel',
        maxLength: 13,
        onBlur: (e) => actions.setSenior({ phone: formatPhone(e.target.value) }),
      })}
      <p id="senior-note" className="rounded-2xl bg-notice p-3 text-xl leading-relaxed text-notice-foreground">
        연습이라 예시 그대로 눌러도 돼요. 쓴 내용은 이 기기에만 남아요
      </p>
      {children}
      <BigButton type="submit" className="min-h-16 text-2xl">
        <ShieldCheck aria-hidden="true" />
        {submitLabel}
      </BigButton>
    </form>
  )
}
