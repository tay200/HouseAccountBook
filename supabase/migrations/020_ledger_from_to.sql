-- 통장 기록: 돈이 어디서 와서 어디로 갔는지 (출발지 → 목적지).
-- 앱은 비워 둔 쪽에 이 통장 이름을 채운다 (입금이면 목적지, 출금이면 출발지).
-- 즐겨찾기도 같은 값을 들고 있다가 폼을 채운다. 예전 기록은 빈칸으로 남는다.

alter table public.ledger_entries
  add column from_place text,
  add column to_place text;

alter table public.ledger_favorites
  add column from_place text,
  add column to_place text;
