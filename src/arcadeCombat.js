export const ARCADE_WEAPONS = Object.freeze({
  energy: Object.freeze({ id: "energy", label: "ENERGY", cooldown: 170, damage: 1, speed: 780, scale: 1.8, tint: 0xffa94d, spread: [0], explosiveRadius: 0, lifetime: 1500 }),
  rifle: Object.freeze({ id: "rifle", label: "MACHINE GUN", cooldown: 125, damage: 1, speed: 1040, scale: 1.25, tint: 0xffdf82, spread: [0], explosiveRadius: 0, lifetime: 1250 }),
  shotgun: Object.freeze({ id: "shotgun", label: "SHOTGUN", cooldown: 440, damage: 2, speed: 760, scale: 1.45, tint: 0xffb66d, spread: [-0.34, -0.17, 0, 0.17, 0.34], explosiveRadius: 0, lifetime: 950 }),
  rocket: Object.freeze({ id: "rocket", label: "ROCKET", cooldown: 680, damage: 2, speed: 510, scale: 2.25, tint: 0xff7652, spread: [0], explosiveRadius: 104, lifetime: 2600 }),
});

const WEAPON_ORDER = Object.freeze(["energy", "rifle", "shotgun", "rocket"]);

export function getNextArcadeWeapon(currentWeapon) {
  const index = WEAPON_ORDER.indexOf(currentWeapon);
  return WEAPON_ORDER[(index + 1 + WEAPON_ORDER.length) % WEAPON_ORDER.length];
}
