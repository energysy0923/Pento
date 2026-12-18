// "누가 공부할까?" — pick one of up to 3 profiles, or make a new one.
import { CharIcon } from './CharIcon';
import { CHARS } from './chars';
import { MAX_PROFILES, type Profile } from './store';

type Props = { list: Profile[]; currentId: string | null; onPick: (id: string) => void; onNew: () => void; onClose: () => void };

export function ProfileSheet({ list, currentId, onPick, onNew, onClose }: Props) {
  return (
    <div className="sheet" onClick={onClose}>
      <div className="sheet-card" role="dialog" aria-label="누가 공부할까?" onClick={(e) => e.stopPropagation()}>
        <button className="press sheet-x" aria-label="닫기" onClick={onClose}>
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 L19 19 M19 5 L5 19" stroke="#C7A27A" strokeWidth="3" strokeLinecap="round" /></svg>
        </button>
        <div className="h sheet-t">누가 공부할까?</div>
        <div className="sheet-row">
          {list.map((p) => (
            <button key={p.id} className={'pf talk' + (p.id === currentId ? ' on' : '')} onClick={() => onPick(p.id)} aria-label={`${p.name} (${CHARS[p.char]?.name || ''})`}>
              <CharIcon k={p.char} w={60} h={85} />
              <span className="h pf-n">{p.name}</span>
            </button>
          ))}
          {list.length < MAX_PROFILES && (
            <button className="pf pf-new" onClick={onNew} aria-label="새 친구 만들기">
              <span className="pf-plus" aria-hidden="true">+</span>
              <span className="h pf-n">새 친구</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
