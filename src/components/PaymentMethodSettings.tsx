import { useState, type FormEvent } from 'react'
import { useDeletePaymentMethod, usePaymentMethods, useSavePaymentMethod } from '../api/paymentMethods'
import { PAYMENT_KIND_LABEL, type PaymentKind, type PaymentMethod } from '../lib/types'

const KINDS = Object.keys(PAYMENT_KIND_LABEL) as PaymentKind[]

function KindSelect({ value, onChange }: { value: PaymentKind; onChange: (kind: PaymentKind) => void }) {
  return (
    <select className="input py-1.5" value={value} onChange={(e) => onChange(e.target.value as PaymentKind)}>
      {KINDS.map((k) => (
        <option key={k} value={k}>{PAYMENT_KIND_LABEL[k]}</option>
      ))}
    </select>
  )
}

export default function PaymentMethodSettings() {
  const { data: paymentMethods = [] } = usePaymentMethods()
  const save = useSavePaymentMethod()
  const [name, setName] = useState('')
  const [kind, setKind] = useState<PaymentKind>('card')

  function handleAdd(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    // 할인율은 추가한 뒤 줄에서 바꾼다
    save.mutate({ name: name.trim(), kind, discount_rate: 0 }, { onSuccess: () => setName('') })
  }

  return (
    <div className="card space-y-4">
      <h3 className="font-semibold">결제수단 (지출구분)</h3>
      <ul className="divide-y divide-slate-100">
        {paymentMethods.map((p) => (
          <PaymentMethodRow key={p.id} paymentMethod={p} />
        ))}
      </ul>
      <form onSubmit={handleAdd} className="flex gap-2">
        <KindSelect value={kind} onChange={setKind} />
        <input className="input min-w-0 flex-1" placeholder="예: 신한카드, 국민은행 월급통장" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-secondary" disabled={!name.trim() || save.isPending}>추가</button>
      </form>
    </div>
  )
}

function PaymentMethodRow({ paymentMethod }: { paymentMethod: PaymentMethod }) {
  const save = useSavePaymentMethod()
  const remove = useDeletePaymentMethod()
  const [name, setName] = useState(paymentMethod.name)
  const [kind, setKind] = useState(paymentMethod.kind)
  // 입력 중에는 글자로 들고 있다가 저장할 때 숫자로 (빈칸 = 0)
  const [rateText, setRateText] = useState(paymentMethod.discount_rate ? String(paymentMethod.discount_rate) : '')
  const rate = Number(rateText || 0)
  const rateValid = Number.isFinite(rate) && rate >= 0 && rate < 100
  const changed = name.trim() !== paymentMethod.name || kind !== paymentMethod.kind || rate !== paymentMethod.discount_rate

  function handleDelete() {
    if (!confirm(`'${paymentMethod.name}'을(를) 삭제할까요?\n이 결제수단을 쓴 거래는 결제수단이 비워집니다.`)) return
    remove.mutate(paymentMethod.id)
  }

  return (
    <li className="flex items-center gap-2 py-1.5">
      <KindSelect value={kind} onChange={setKind} />
      <input className="input min-w-0 flex-1 py-1.5" value={name} onChange={(e) => setName(e.target.value)} />
      <label
        className="flex shrink-0 items-center gap-1 text-xs text-slate-500"
        title="쓸 때마다 이용금액에서 깎이는 할인율. 지출 입력에서 이 결제수단을 고르면 할인 칸이 자동으로 채워져요."
      >
        할인
        <input
          type="number"
          min="0"
          max="99"
          step="any"
          className={`input w-16 py-1.5 text-right ${rateValid ? '' : 'border-red-400'}`}
          placeholder="0"
          value={rateText}
          onChange={(e) => setRateText(e.target.value)}
        />
        %
      </label>
      {changed && (
        <button
          className="btn btn-primary py-1.5"
          disabled={!name.trim() || !rateValid || save.isPending}
          onClick={() => save.mutate({ id: paymentMethod.id, name: name.trim(), kind, discount_rate: rate })}
        >
          저장
        </button>
      )}
      <button className="btn btn-danger-text" onClick={handleDelete}>삭제</button>
    </li>
  )
}
