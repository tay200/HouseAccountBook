-- 결제수단 할인율(%): 나주사랑카드처럼 쓸 때마다 이용금액의 몇 %가 깎이는 결제수단.
-- 지출 입력에서 이 결제수단을 고르면 할인 칸에 결제금액 × 할인율이 자동으로 채워진다.
-- 거래에는 지금처럼 할인 금액(원)과 실지출만 저장한다. 0 이면 할인 없음.

alter table public.payment_methods
  add column discount_rate numeric not null default 0
    check (discount_rate >= 0 and discount_rate < 100);
