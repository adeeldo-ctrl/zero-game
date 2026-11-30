import test from "node:test";
import assert from "node:assert/strict";
import { ARCADE_WEAPONS, getNextArcadeWeapon } from "./arcadeCombat.js";

test("arcade combat exposes the existing energy attack plus three selectable weapons", () => {
  assert.deepEqual(Object.keys(ARCADE_WEAPONS), ["energy", "rifle", "shotgun", "rocket"]);
  assert.equal(ARCADE_WEAPONS.energy.damage, 1);
  assert.equal(ARCADE_WEAPONS.rifle.cooldown < ARCADE_WEAPONS.shotgun.cooldown, true);
  assert.equal(ARCADE_WEAPONS.shotgun.spread.length, 5);
  assert.equal(ARCADE_WEAPONS.rocket.explosiveRadius > 0, true);
});

test("weapon cycling is deterministic and wraps back to energy", () => {
  assert.equal(getNextArcadeWeapon("energy"), "rifle");
  assert.equal(getNextArcadeWeapon("rifle"), "shotgun");
  assert.equal(getNextArcadeWeapon("shotgun"), "rocket");
  assert.equal(getNextArcadeWeapon("rocket"), "energy");
  assert.equal(getNextArcadeWeapon("unknown"), "rifle");
});
