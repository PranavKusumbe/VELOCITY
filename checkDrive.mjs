import { advance, profiles } from "./src/road.ts";
import assert from "node:assert/strict";
for (const hz of [30, 60, 120]) {
  for (const [mode, { limit, hundred, name }] of profiles.entries()) {
    let s = 0;
    for (let step = 1; step <= hz * 16; step++) {
      s = advance(s, 1 / hz, mode, true);
      if (step === Math.round(hz * hundred))
        assert.ok(Math.abs(s - 100) < 0.001);
      assert.ok(s <= limit);
    }
    assert.equal(s, limit);
    for (let step = 1; step <= hz * 12; step++)
      s = advance(s, 1 / hz, mode, false);
    assert.equal(s, 0);
    console.log(hz, name, hundred, limit, "passed");
  }
}
