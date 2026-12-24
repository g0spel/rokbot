import { describe, expect, it } from 'vitest';
import { ADMIN_HTML } from '../src/server/admin-ui.js';

function numberInputAttrs(id: string): { min: number; step: number } {
  const m = new RegExp(`id="${id}" type="number" min="(\\d+)" step="(\\d+)"`).exec(ADMIN_HTML);
  expect(m, `${id} number input`).toBeTruthy();
  return { min: Number(m![1]), step: Number(m![2]) };
}

describe('model profile context window inputs', () => {
  it('accepts the preset chip values and common provider windows', () => {
    const ctx = numberInputAttrs('prfCtx');
    const sum = numberInputAttrs('prfSum');
    // Preset chips set 64K / 128K / 200K / 1M and a 75% summary threshold.
    // With min=4096 step=1024 the browser rejected 64000, 200000 and
    // 1000000 as step mismatches, so the form could not be submitted.
    for (const tokens of [64_000, 128_000, 200_000, 1_000_000, 1_048_576]) {
      expect((tokens - ctx.min) % ctx.step, `context ${tokens}`).toBe(0);
      const summary = Math.round(tokens * 0.75);
      expect((summary - sum.min) % sum.step, `summary ${summary}`).toBe(0);
    }
  });
});
