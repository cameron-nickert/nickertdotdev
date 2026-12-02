export type MarkupGuest = { name: string; icon: string; color: string };

const cookieName = "nickert_markup_guest";
const adjectives = ["Bold", "Cosmic", "Curious", "Dapper", "Electric", "Fast", "Friendly", "Galactic", "Happy", "Lucky", "Mighty", "Neon", "Nimble", "Pocket", "Quiet", "Retro", "Secret", "Sleepy", "Tiny", "Turbo", "Wandering", "Wily"];
const nouns = [
  ["Axolotl", "🦎"], ["Badger", "🦡"], ["Capybara", "🐹"], ["Duck", "🦆"], ["Fox", "🦊"],
  ["Frog", "🐸"], ["Gecko", "🦎"], ["Hedgehog", "🦔"], ["Koala", "🐨"], ["Octopus", "🐙"],
  ["Otter", "🦦"], ["Owl", "🦉"], ["Panda", "🐼"], ["Penguin", "🐧"], ["Raccoon", "🦝"],
  ["Shark", "🦈"], ["Sloth", "🦥"], ["Squid", "🦑"], ["Turtle", "🐢"], ["Whale", "🐋"]
];
const colors = ["#AD5238", "#3C7A65", "#755398", "#376B9D", "#866025", "#A34074", "#417E88"];

function pick<T>(options: readonly T[]) {
  return options[Math.floor(Math.random() * options.length)];
}

export function getMarkupGuest(): MarkupGuest {
  const saved = document.cookie.split("; ").find((cookie) => cookie.startsWith(cookieName + "="));
  if (saved) {
    try {
      const guest = JSON.parse(decodeURIComponent(saved.slice(cookieName.length + 1)));
      if (typeof guest.name === "string" && /^[A-Za-z]+ [A-Za-z]+$/.test(guest.name) && guest.name.length <= 28
        && nouns.some((entry) => entry[1] === guest.icon) && colors.includes(guest.color)) return guest;
    } catch {
      // Replace a stale or malformed guest cookie.
    }
  }

  const [noun, icon] = pick(nouns);
  const guest = { name: `${pick(adjectives)} ${noun}`, icon, color: pick(colors) };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${cookieName}=${encodeURIComponent(JSON.stringify(guest))}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
  return guest;
}
