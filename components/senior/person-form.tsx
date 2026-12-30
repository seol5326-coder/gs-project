'use client'

import { useRef, useState } from 'react'
import { NAME_MAX, formatPhone, isPhone, type Person } from '@/lib/senior-data'
import { BigButton } from './ui'
import { useKeepInputVisible } from './use-keep-input-visible'

type Field = keyof Person

const ERRORS: Record<Field, string> = {
  name: '이름을 써 주세요',
  phone: '전화번호를 끝까지 써 주세요. 예: 010-0000-0000',
}

/** 등록할 사람의 이름과 전화번호. 예시 값이 채워져 있어 고치지 않고 넘어가도 된다. */
export function PersonForm({
  id,
  value,
  example,
  onChange,
  phoneLabel,
  submitLabel,
  onSubmit,
  children,
}: {
  id: string
  value: Person
  example: Person
  onChange: (change: Partial<Person>) => void
  phoneLabel: string
  submitLabel: React.ReactNode
  onSubmit: () => void
  children?: React.ReactNode
}) {
  const [error, setError] = useState<Field | null>(null)
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null) }
  useKeepInputVisible()

  const submit = () => {
    const wrong = !value.name.trim() ? 'name' : !isPhone(value.phone) ? 'phone' : null
    setError(wrong)
    if (wrong) refs[wrong].current?.focus()
    else onSubmit()
  }

  const field = (key: Field, label: string, props: React.ComponentProps<'input'>) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-${key}`} className="text-xl font-bold">
        {label}
      </label>
      <input
        ref={refs[key]}
        id={`${id}-${key}`}
        value={value[key]}
        autoComplete="off"
        aria-invalid={error === key}
        aria-describedby={error === key ? `${id}-${key}-error ${id}-note` : `${id}-note`}
        // 예시 값은 지우지 않고 바로 새로 쓸 수 있게 한꺼번에 고른다.
        onFocus={(e) => {
          if (e.target.value === example[key]) e.target.select()
        }}
        onChange={(e) => {
          setError(null)
          onChange({ [key]: e.target.value })
        }}
        className="min-h-14 w-full rounded-lg border-2 border-primary bg-card px-4 text-xl aria-invalid:border-destructive"
        {...props}
      />
      {error === key && (
        <p id={`${id}-${key}-error`} role="alert" className="rounded-lg bg-error px-3 py-2 text-xl font-bold text-error-foreground">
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
      {field('name', '이름', { maxLength: NAME_MAX })}
      {field('phone', phoneLabel, {
        type: 'tel',
        inputMode: 'tel',
        maxLength: 13,
        onBlur: (e) => onChange({ phone: formatPhone(e.target.value) }),
      })}
      <p id={`${id}-note`} className="rounded-2xl bg-notice p-3 text-xl leading-relaxed text-notice-foreground">
        연습이라 예시 그대로 눌러도 돼요. 쓴 내용은 이 기기에만 남아요
      </p>
      {children}
      <BigButton type="submit" className="min-h-16 text-2xl">
        {submitLabel}
      </BigButton>
    </form>
  )
}
