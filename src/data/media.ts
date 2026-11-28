export function photo(id: string, width = 1400) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=75`;
}

export const covers = {
  cut: photo("1503951914875-452162b0f3f1"),
  shop: photo("1585747860715-2ba37e788b70"),
  chairs: photo("1521590832167-7bcbfaa6381f"),
  floor: photo("1560066984-138dadb4c035"),
  studio: photo("1633681926022-84c23e8cb2d6"),
  colour: photo("1562322140-8baeececf3df"),
  mirrors: photo("1522337360788-8b13dee7a37e"),
  portrait: photo("1599351431202-1e0f0137899a"),
  beard: photo("1621605815971-fbc98d665033"),
  tools: photo("1516975080664-ed2fc6a32937"),
  classic: photo("1493256338651-d82f7acb2b38"),
  fade: photo("1605497788044-5a32c7078486"),
  cape: photo("1622286342621-4bd786c2447c"),
  wash: photo("1559599101-f09722fb4948"),
  window: photo("1470259078422-826894b933aa"),
  style: photo("1595476108010-b4d1f102b1b1"),
  stylist: photo("1634449571010-02389ed0f9b0"),
  long: photo("1522336572468-97b06e8ef143"),
  chair2: photo("1600948836101-f9ffda59d250"),
  basin: photo("1580618672591-eb180b1a973f"),
  makeup: photo("1519415387722-a1c3bbef716c"),
};

const men = [
  "1500648767791-00dcc994a43e",
  "1506794778202-cad84cf45f1d",
  "1507003211169-0a1dd7228f2d",
  "1492562080023-ab3db95bfbce",
  "1504257432389-52343af06ae3",
  "1552374196-c4e7ffc6e126",
  "1463453091185-61582044d556",
  "1599351431202-1e0f0137899a",
];

const women = [
  "1534528741775-53994a69daeb",
  "1524504388940-b1c1722653e1",
  "1488426862026-3ee34a7d66df",
  "1531746020798-e6953c6e8e04",
  "1544005313-94ddf0286df2",
  "1438761681033-6461ffad8d80",
  "1580489944761-15a19d654956",
  "1573496359142-b8d87734a5a2",
];

export function portrait(kind: "men" | "women", index: number) {
  const pool = kind === "men" ? men : women;
  return photo(pool[index % pool.length] ?? pool[0], 480);
}
