// 한글 마을 화면 틀: 그림(SVG 문자열) 한 장 + 누르는 자리(hit)마다 투명 버튼. (한자 마을 HanjaStage와 같은 방식)
import type { ReactNode } from 'react';
import '../writing/writing.css';
import '../hanja/hanja.css';
import './hangul.css';
import { WH } from './art';

type Hits = Record<string, [number, number, number, number]>;
const LABEL: Record<string, string> = {
  close: '돌아가기', go: '시작하기', next: '다음', prev: '이전', again: '다시 보기', name: '이름 듣기', sound: '소리 듣기', spk: '소리 듣기',
  start: '시작', manual: '한 장씩 보기', pause: '멈추기', auto: '다시 자동', check: '확인하러 가자', card: '낱말 카드',
  basket: '열매 바구니', more: '계속하기', warm: '오늘의 준비 운동', fill: '낱말 맞추기', book: '우표 모음첩', paper: '쓰는 칸',
  f0: '자음 밭', f1: '모음 밭', f2: '가나다라 밭',
};
const label = (id: string) => LABEL[id] || (/^c\d$/.test(id) ? `${+id[1] + 1}번 보기` : /^s\d$/.test(id) ? `${+id[1] + 1}번 카드` : /^t\d$/.test(id) ? `${+id[1] + 1}번 쪽` : /^w\d$/.test(id) ? `${+id[1] + 1}번 낱말` : /^k\d+$/.test(id) ? `${+id.slice(1) + 1}번 자음` : id);

export function HangulStage({ P, name, svg, hits, on, fadeKey, children, data, onSwipe }: {
  P: boolean; name: string; svg: string; hits: Hits; on: Record<string, (() => void) | undefined>; fadeKey?: string | number; children?: ReactNode; data?: Record<string, string | number>;
  /** 화면을 옆으로 밀면 (-1 오른쪽으로 밀기 = 이전, 1 왼쪽으로 밀기 = 다음) */
  onSwipe?: (d: -1 | 1) => void;
}) {
  const [W, H] = WH(P);
  const attrs: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(data || {})) attrs['data-' + k] = v;
  let sx = 0, sy = 0, st = 0;
  const down = (e: React.PointerEvent) => { sx = e.clientX; sy = e.clientY; st = 1; };
  const up = (e: React.PointerEvent) => {
    if (!st || !onSwipe) return; st = 0;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1);
  };
  return (
    <div className={'dc-root wr hjr hgr ' + (P ? 'dc-' + name : 'dc-Phone' + name)} style={{ width: W, height: H }} {...attrs}
      onPointerDown={onSwipe ? down : undefined} onPointerUp={onSwipe ? up : undefined}>
      <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', touchAction: onSwipe ? 'pan-y' : undefined }}>
        <svg key={fadeKey} className="wfade" width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
        {children}
        {Object.entries(hits).filter(([id]) => on[id]).map(([id, [x, y, w, h]]) => (
          <div key={id} role="button" aria-label={label(id)} data-hit={id} className="hhit whit" onClick={on[id]}
            style={{ left: x, top: y, width: w, height: h }} />
        ))}
      </div>
    </div>
  );
}
