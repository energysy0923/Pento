// 한자 마을 화면 틀: 그림(SVG 문자열) 한 장 + 누르는 자리(hit)마다 투명 버튼.
import type { ReactNode } from 'react';
import '../writing/writing.css';
import './hanja.css';
import { WH } from './art';

type Hits = Record<string, [number, number, number, number]>;
/** 누르는 자리 이름 → 읽어 주는 이름 (화면 읽기·검사용) */
const LABEL: Record<string, string> = {
  close: '돌아가기', book: '내 도장첩', go: '시작하기', next: '다음', again: '다시 보기', mean: '뜻 듣기', sound: '소리 듣기',
  m0: '낱말 만두', m1: '합체 만두',
};
const label = (id: string) => LABEL[id] || (/^u\d$/.test(id) ? `${+id[1] + 1}번 연잎` : /^c\d$/.test(id) ? `${+id[1] + 1}번 보기` : /^s\d$/.test(id) ? `${+id[1] + 1}번 자리` : /^t\d$/.test(id) ? `${+id[1] + 1}번 쪽` : /^w\d$/.test(id) ? `${+id[1] + 1}번 낱말` : /^k\d+$/.test(id) ? `${+id.slice(1) + 1}번 한자` : id);

export function HanjaStage({ P, name, svg, hits, on, fadeKey, children, data }: {
  P: boolean; name: string; svg: string; hits: Hits; on: Record<string, (() => void) | undefined>; fadeKey?: string | number; children?: ReactNode; data?: Record<string, string | number>;
}) {
  const [W, H] = WH(P);
  const attrs: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(data || {})) attrs['data-' + k] = v;
  return (
    <div className={'dc-root wr hjr ' + (P ? 'dc-' + name : 'dc-Phone' + name)} style={{ width: W, height: H }} {...attrs}>
      <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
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
