import { describe, expect, it } from 'vitest';
import { aiDeploy, aiDraft } from './ai';
import { isKing, piecesWithRole } from './heroes';
import { applyAbility, createInitialState, endTurn, legalMoves, movePiece } from './engine';
import type { DeployedPiece, GameState } from './types';

function findPiece(s: GameState, heroId: string, side: 'gold' | 'azure') {
  return Object.values(s.pieces).find((p) => p.heroId === heroId && p.side === side)!;
}

describe('مهره‌های عادی شطرنج و افراسیاب', () => {
  it('سرباز عادی فقط مستقیم می‌رود و فقط مورب ضربه می‌زند', () => {
    const gold: DeployedPiece[] = [
      { heroId: 'king', r: 7, c: 4 },
      { heroId: 'pawn', r: 6, c: 4 },
    ];
    const azure: DeployedPiece[] = [
      { heroId: 'king', r: 0, c: 0 },
      { heroId: 'pawn', r: 5, c: 3 },
    ];
    const s = createInitialState(gold, azure);
    const pawn = findPiece(s, 'pawn', 'gold');
    const targets = legalMoves(s, pawn.id).map((m) => `${m.r},${m.c}`);
    expect(targets).toEqual(expect.arrayContaining(['5,4', '5,3']));
    expect(targets).not.toContain('5,5');
    expect(targets).not.toContain('6,5');
    expect(targets).not.toContain('7,4');
  });

  it('سرباز عادی در ردیف آخر به وزیر ارتقا می‌یابد', () => {
    const gold: DeployedPiece[] = [
      { heroId: 'king', r: 7, c: 4 },
      { heroId: 'pawn', r: 1, c: 4 },
    ];
    const azure: DeployedPiece[] = [{ heroId: 'king', r: 0, c: 0 }];
    let s = createInitialState(gold, azure);
    const pawn = findPiece(s, 'pawn', 'gold');
    s = movePiece(s, pawn.id, 0, 4);
    expect(s.pieces[pawn.id].heroId).toBe('queen');
    expect(s.pieces[pawn.id].r).toBe(0);
  });

  it('اسب عادی از روی مهره‌ها می‌پرد', () => {
    const gold: DeployedPiece[] = [
      { heroId: 'king', r: 7, c: 4 },
      { heroId: 'knight', r: 7, c: 1 },
      { heroId: 'pawn', r: 6, c: 1 },
      { heroId: 'pawn', r: 6, c: 0 },
    ];
    const azure: DeployedPiece[] = [{ heroId: 'king', r: 0, c: 0 }];
    const s = createInitialState(gold, azure);
    const horse = findPiece(s, 'knight', 'gold');
    const targets = legalMoves(s, horse.id).map((m) => `${m.r},${m.c}`);
    expect(targets).toContain('5,0');
    expect(targets).toContain('5,2');
  });

  it('اسب عادی و افراسیاب هم‌نقش و قابل تعویض‌اند', () => {
    const knights = piecesWithRole('knight').map((h) => h.id);
    expect(knights).toContain('knight');
    expect(knights).toContain('afrasiab');
    expect(piecesWithRole('queen').map((h) => h.id)).toContain('rostam');
    expect(isKing('king')).toBe(true);
    expect(isKing('shah')).toBe(true);
    expect(isKing('afrasiab')).toBe(false);
  });

  it('آرایش خودکار هر سپاه در ردیف‌های خودی و بدون هم‌پوشانی است', () => {
    const army = aiDraft(8, 24);
    expect(army).toHaveLength(8);

    const azure = aiDeploy(army, 'shah', 'azure');
    expect(azure).toHaveLength(9);
    expect(azure.every((p) => p.r === 0 || p.r === 1)).toBe(true);
    expect(azure.find((p) => p.heroId === 'shah')!.r).toBe(0);

    const gold = aiDeploy(army, 'shah');
    expect(gold.every((p) => p.r === 6 || p.r === 7)).toBe(true);

    expect(new Set(azure.map((p) => `${p.r},${p.c}`)).size).toBe(azure.length);
  });

  it('فرمان توران افراسیاب دشمن را قفل می‌کند', () => {
    const gold: DeployedPiece[] = [
      { heroId: 'king', r: 7, c: 4 },
      { heroId: 'afrasiab', r: 6, c: 3 },
    ];
    const azure: DeployedPiece[] = [
      { heroId: 'king', r: 0, c: 0 },
      { heroId: 'sohrab', r: 3, c: 3 },
    ];
    let s = createInitialState(gold, azure);
    const afrasiab = findPiece(s, 'afrasiab', 'gold');
    const sohrab = findPiece(s, 'sohrab', 'azure');
    s = applyAbility(s, afrasiab.id, { targetPieceId: sohrab.id });
    expect(s.pieces[sohrab.id].rootedUntil).toBeGreaterThan(s.turnNumber);
    s = endTurn(s);
    expect(legalMoves(s, sohrab.id).length).toBe(0);
  });
});
