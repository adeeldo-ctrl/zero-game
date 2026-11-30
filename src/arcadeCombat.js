export const ARCADE_WEAPONS = Object.freeze({
  pistol: Object.freeze({ id: "pistol", label: "PISTOL", cooldown: 260, damage: 1, speed: 850, scale: 1.05, tint: 0xffe4a1, spread: [0], explosiveRadius: 0, lifetime: 1100 }),
  rifle: Object.freeze({ id: "rifle", label: "HEAVY MACHINE GUN", cooldown: 95, damage: 1, speed: 1120, scale: 1.2, tint: 0xffd46a, spread: [0], explosiveRadius: 0, lifetime: 1250 }),
  shotgun: Object.freeze({ id: "shotgun", label: "SHOTGUN", cooldown: 480, damage: 2, speed: 760, scale: 1.5, tint: 0xffad65, spread: [-0.38, -0.19, 0, 0.19, 0.38], explosiveRadius: 0, lifetime: 850 }),
  rocket: Object.freeze({ id: "rocket", label: "ROCKET LAUNCHER", cooldown: 720, damage: 3, speed: 520, scale: 2.15, tint: 0xff7055, spread: [0], explosiveRadius: 116, lifetime: 2600 }),
  flame: Object.freeze({ id: "flame", label: "FLAME SHOT", cooldown: 330, damage: 2, speed: 620, scale: 1.8, tint: 0xff7b32, spread: [-0.12, 0, 0.12], explosiveRadius: 0, lifetime: 760 }),
  laser: Object.freeze({ id: "laser", label: "LASER GUN", cooldown: 390, damage: 3, speed: 1480, scale: 2.3, tint: 0x72eaff, spread: [0], explosiveRadius: 0, lifetime: 1000 }),
});

const WEAPON_ORDER = Object.freeze(["pistol", "rifle", "shotgun", "rocket", "flame", "laser"]);

export function getNextArcadeWeapon(currentWeapon) {
  const index = WEAPON_ORDER.indexOf(currentWeapon);
  return WEAPON_ORDER[(index < 0 ? 1 : index + 1) % WEAPON_ORDER.length];
}
