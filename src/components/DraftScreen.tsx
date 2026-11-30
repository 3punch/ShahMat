import { useState } from 'react';
import { KING_OPTIONS, pieceDef, piecesWithRole } from '../game/heroes';
import type { HeroDef } from '../game/types';
import { BUDGET, MAX_COPIES, ROLE_LABEL, ROLE_ORDER, TEAM_SIZE } from '../game/types';
import { armyCost } from '../game/engine';
import { sideTitle, toFa } from '../lib/fa';
import { Portrait } from './PieceIcon';

interface Props {
  side: 'gold' | 'azure';
  onConfirm: (pieces: string[], kingId: string) => void;
}

const CHEAPEST = 1; // ارزان‌ترین مهره (سرباز عادی)

export default function DraftScreen({ side, onConfirm }: Props) {
  const [team, setTeam] = useState<string[]>([]);
  const [kingId, setKingId] = useState('shah');
  const [swapAt, setSwapAt] = useState<number | null>(null);

  const spent = armyCost(team);
  const left = BUDGET - spent;
  const countOf = (id: string) => team.filter((x) => x === id).length;

  const costOf = (id: string) => pieceDef(id)?.cost ?? 0;

  const canAdd = (h: HeroDef) => {
    if (team.length >= TEAM_SIZE) return false;
    if (countOf(h.id) >= MAX_COPIES) return false;
    const remainingSlots = TEAM_SIZE - team.length - 1;
    return spent + h.cost + remainingSlots * CHEAPEST <= BUDGET;
  };

  const add = (h: HeroDef) => {
    if (!canAdd(h)) return;
    setTeam([...team, h.id]);
  };

  const removeAt = (idx: number) => setTeam(team.filter((_, i) => i !== idx));

  const applySwap = (idx: number, heroId: string) => {
    const old = team[idx];
    if (!old) return;
    if (countOf(heroId) >= MAX_COPIES) return;
    const newSpent = spent - costOf(old) + costOf(heroId);
    if (newSpent > BUDGET) return;
    const next = [...team];
    next[idx] = heroId;
    setTeam(next);
    setSwapAt(null);
  };

  const ready = team.length === TEAM_SIZE && spent <= BUDGET;
  const swapFrom = swapAt !== null ? team[swapAt] : null;

  return (
    <div className="screen">
      <div className="screen-head">
        <div>
          <h2>چیدن سپاه {sideTitle(side)}</h2>
          <p>
            برای هر نقش، مهره‌ی <b>عادی شطرنج</b> یا <b>قهرمان اساطیری</b> را انتخاب کن. بعداً هم می‌توانی هر مهره را با
            هم‌نقشش عوض کنی.
          </p>
        </div>
        <div className="budget-pill">
          بودجه‌ی باقی‌مانده: {toFa(left)} از {toFa(BUDGET)} امتیاز
        </div>
      </div>

      <div className="draft-layout">
        <div>
          {ROLE_ORDER.map((role) => (
            <section className="role-group" key={role}>
              <div className="role-head">
                <h3>{ROLE_LABEL[role]}</h3>
                <span>
                  {role === 'king' ? 'شاه سپاه — اجباری و رایگان' : 'مهره‌ی عادی یا قهرمان اساطیری'}
                </span>
              </div>
              <div className="hero-grid">
                {role === 'king'
                  ? KING_OPTIONS.map((h) => (
                      <button
                        key={h.id}
                        className={`hero-card ${kingId === h.id ? 'active' : ''}`}
                        onClick={() => setKingId(h.id)}
                      >
                        <CardBody hero={h} selected={kingId === h.id} />
                      </button>
                    ))
                  : piecesWithRole(role).map((h) => {
                      const can = canAdd(h);
                      const cnt = countOf(h.id);
                      return (
                        <button
                          key={h.id}
                          className={`hero-card ${can ? '' : 'disabled'}`}
                          onClick={() => can && add(h)}
                          disabled={!can}
                        >
                          <CardBody hero={h} count={cnt} />
                        </button>
                      );
                    })}
              </div>
            </section>
          ))}
        </div>

        <div className="team-panel">
          <h3>
            سپاه تو ({toFa(team.length)}/{toFa(TEAM_SIZE)})
          </h3>
          <div className="team-slots">
            <div className="team-slot filled king-slot">
              <Portrait heroId={kingId} size={30} />
              <span>{pieceDef(kingId).name} (شاه)</span>
              <button
                className="swap-btn"
                title="تعویض شاه عادی و کی‌خسرو"
                onClick={() => setKingId(kingId === 'shah' ? 'king' : 'shah')}
              >
                ⇄
              </button>
            </div>
            {Array.from({ length: TEAM_SIZE }).map((_, i) => {
              const id = team[i];
              if (!id) return <div className="team-slot" key={i}>خالی</div>;
              return (
                <div className="team-slot filled" key={i}>
                  <Portrait heroId={id} size={30} />
                  <span>
                    {pieceDef(id)?.name ?? id}
                  </span>
                  <button
                    className="swap-btn"
                    title="تعویض با هم‌نقش عادی/اساطیری"
                    onClick={() => setSwapAt(i)}
                  >
                    ⇄
                  </button>
                  <button className="rm" onClick={() => removeAt(i)} title="حذف">
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
          <div className="stat-row">
            <span className="tag gold-tag">هزینه: {toFa(spent)}</span>
            <span className="tag">مانده: {toFa(left)}</span>
          </div>
          <button className="btn wide" disabled={!ready} onClick={() => onConfirm(team, kingId)}>
            آماده است — ادامه
          </button>
          <p className="hint">
            نکته: مهره‌های عادی شطرنج قابلیت ویژه ندارند اما ارزان و ساده‌اند. با دکمه‌ی ⇄ هر مهره را با هم‌نقش
            اساطیری‌اش عوض کن (مثلاً اسب ← افراسیاب). سرباز عادی در ردیف آخر وزیر می‌شود.
          </p>
        </div>
      </div>

      {swapAt !== null && swapFrom && (
        <div className="overlay" onClick={() => setSwapAt(null)}>
          <div className="dialog swap-dialog" onClick={(e) => e.stopPropagation()}>
            <h2>تعویض مهره</h2>
            <p>
              مهره‌ی فعلی: <b>{nameOf(swapFrom)}</b> — یکی از هم‌نقش‌های زیر را انتخاب کن.
            </p>
            <div className="swap-list">
              {piecesWithRole(pieceDef(swapFrom).role).map((h) => {
                const diff = h.cost - costOf(swapFrom);
                const blocked =
                  h.id === swapFrom || countOf(h.id) >= MAX_COPIES || spent + diff > BUDGET;
                return (
                  <button
                    key={h.id}
                    className={`swap-option ${blocked ? 'disabled' : ''}`}
                    disabled={blocked}
                    onClick={() => applySwap(swapAt, h.id)}
                  >
                    <Portrait heroId={h.id} size={36} />
                    <div className="swap-name">
                      <b>{h.name}</b>
                      <small>{h.family === 'standard' ? 'عادی' : 'اساطیری'} · {h.moveText}</small>
                    </div>
                    <span className={diff > 0 ? 'tag red-tag' : 'tag gold-tag'}>
                      {h.cost === 0 ? 'رایگان' : `${diff > 0 ? '+' : ''}${toFa(diff)} امتیاز`}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="row">
              <button className="btn secondary" onClick={() => setSwapAt(null)}>
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function nameOf(id: string) {
  return pieceDef(id)?.name ?? id;
}

function CardBody({
  hero,
  selected,
  count = 0,
}: {
  hero: HeroDef;
  selected?: boolean;
  count?: number;
}) {
  return (
    <>
      <div className="hero-card-top">
        <Portrait heroId={hero.id} size={52} />
        <div>
          <p className="hero-name">
            {hero.name}
            {selected ? ' ✓' : ''}
          </p>
          <span className="hero-cost">
            {hero.cost === 0 ? 'رایگان' : `${toFa(hero.cost)} امتیاز`}
            {count > 0 ? ` · انتخاب‌شده: ${toFa(count)}` : ''}
          </span>
          <span className={`family-badge ${hero.family}`}>
            {hero.family === 'standard' ? 'عادی' : 'اساطیری'}
          </span>
        </div>
      </div>
      <div className="hero-move">حرکت: {hero.moveText}</div>
      <div className="hero-ability">
        {hero.ability ? (
          <>
            <b>{hero.ability.name}</b> ({toFa(hero.ability.cooldown)}): {hero.ability.text}
          </>
        ) : (
          'بدون قابلیت ویژه — تنها با حرکت و گرفتن'
        )}
      </div>
    </>
  );
}
