import test from "node:test";
import assert from "node:assert/strict";
import { ARCADE_WEAPONS, getNextArcadeWeapon } from "./arcadeCombat.js";
import { MOBILE_ACTION_BUTTONS } from "./mobileActionQueue.js";

test("arcade gun roster has distinct power, speed and firing patterns", () => {
  assert.deepEqual(Object.keys(ARCADE_WEAPONS), ["pistol", "rifle", "shotgun", "rocket", "flame", "laser"]);
  assert.equal(ARCADE_WEAPONS.pistol.damage, 1);
  assert.equal(ARCADE_WEAPONS.rifle.cooldown < ARCADE_WEAPONS.pistol.cooldown, true);
  assert.equal(ARCADE_WEAPONS.shotgun.spread.length, 5);
  assert.equal(ARCADE_WEAPONS.rocket.explosiveRadius > 0, true);
  assert.equal(ARCADE_WEAPONS.flame.spread.length, 3);
  assert.equal(ARCADE_WEAPONS.laser.damage > ARCADE_WEAPONS.rifle.damage, true);
});

test("gun selection cycles through every weapon and wraps to pistol", () => {
  assert.equal(getNextArcadeWeapon("pistol"), "rifle");
  assert.equal(getNextArcadeWeapon("rifle"), "shotgun");
  assert.equal(getNextArcadeWeapon("shotgun"), "rocket");
  assert.equal(getNextArcadeWeapon("rocket"), "flame");
  assert.equal(getNextArcadeWeapon("flame"), "laser");
  assert.equal(getNextArcadeWeapon("laser"), "pistol");
});

test("mobile combat keeps gun selection, grenade, fire, super, jump and extra moves", () => {
  const actions = MOBILE_ACTION_BUTTONS.map(({ action }) => action);
  for (const action of ["weaponCycle", "grenade", "attack", "super", "jump", "special1", "special2", "special3"]) {
    assert.ok(actions.includes(action), action);
  }
  assert.equal(actions.includes("cyclePower"), false);
});
