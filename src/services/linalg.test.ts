/**
 * Unit tests for the reduced row echelon form and the rank of linalg: hand-derived textbook linear
 * algebra. Every expected value is computable by inspection and is NOT captured from the functions
 * under test.
 */
import { describe, it, expect } from 'vitest';
import { rref, spanRank } from './linalg';

describe('rref / spanRank (moved from TablesPage, R1)', () => {
  it('rref of an identity-like basis is itself', () => {
    // Already reduced: two pivots in columns 0 and 1, nothing to eliminate.
    expect(
      rref(
        [
          [1, 0, 0],
          [0, 1, 0],
        ],
        3,
      ),
    ).toEqual([
      [1, 0, 0],
      [0, 1, 0],
    ]);
  });

  it('rref normalises the pivot to 1', () => {
    // Single row [2,4,0] divided by its pivot 2 -> [1,2,0].
    expect(rref([[2, 4, 0]], 3)).toEqual([[1, 2, 0]]);
  });

  it('rref eliminates above and below the pivot', () => {
    // [[1,1,0],[0,1,1]]: col-1 pivot in row 1 eliminates the 1 in row 0 -> row0 = [1,1,0]-[0,1,1] = [1,0,-1].
    expect(
      rref(
        [
          [1, 1, 0],
          [0, 1, 1],
        ],
        3,
      ),
    ).toEqual([
      [1, 0, -1],
      [0, 1, 1],
    ]);
  });

  it('rref is idempotent', () => {
    // rref(rref(M)) == rref(M) for the rank-2 3x3 example above.
    const once = rref(
      [
        [1, 1, 0],
        [0, 1, 1],
      ],
      3,
    );
    expect(rref(once, 3)).toEqual(once);
  });

  it('rref drops dependent rows', () => {
    // [2,4,0] = 2*[1,2,0], so the second row eliminates to zero and is sliced off -> one row.
    const r = rref(
      [
        [1, 2, 0],
        [2, 4, 0],
      ],
      3,
    );
    expect(r).toEqual([[1, 2, 0]]);
    expect(r).toHaveLength(1);
  });

  it('rref ignores sub-tolerance noise as a pivot', () => {
    // 1e-8 is below RANK_PIVOT_EPS (1e-7): no column yields a pivot -> empty result.
    expect(rref([[1e-8, 0, 0]], 3)).toEqual([]);
  });

  it('spanRank counts independent vectors', () => {
    expect(spanRank([])).toBe(0); // no vectors -> rank 0
    expect(
      spanRank([
        [1, 0],
        [0, 1],
      ]),
    ).toBe(2); // two independent directions
    expect(
      spanRank([
        [1, 2],
        [2, 4],
      ]),
    ).toBe(1); // second row is 2x the first -> rank 1
  });

  it('spanRank matches rref row count', () => {
    // Voigt-like combination basis: two independent rows; both moved functions must agree.
    const basis = [
      [1, 0, 0, 0],
      [0, 1, 0, -1],
    ];
    expect(spanRank(basis)).toBe(2);
    expect(rref(basis, 4)).toHaveLength(2);
  });

  it('spanRank is noise-stable', () => {
    // 1e-16 (engine-noise scale) is below RANK_ELIM_EPS (1e-12), never counted as a direction -> rank 1.
    expect(
      spanRank([
        [1, 0],
        [1e-16, 0],
      ]),
    ).toBe(1);
  });
});
