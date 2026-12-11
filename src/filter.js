// Shared text filter for anonymous participation (same rules as the Advent page, with a length parameter).
const BAD_PREFIX = ["siktir", "sikeyim", "sikerim", "sikim", "sikiyim", "sikik", "sikis", "amk", "amina", "amcik", "orospu", "oruspu", "orosbu", "yarrak", "yarak", "pezevenk", "kahpe", "ibne", "pust", "gavat", "serefsiz", "gotveren", "gotlek", "fuck", "shit", "bitch", "asshole", "motherf"];
const BAD_EXACT = ["aq", "amq", "mk", "sg", "pic", "sik"];
function fold(s) {
  return s.toLocaleLowerCase("tr-TR").replace(/[ıİ]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u")
    .replace(/[@4]/g, "a").replace(/0/g, "o").replace(/[1!]/g, "i").replace(/3/g, "e").replace(/\$/g, "s");
}
export function check(raw, max) {
  const t = String(raw ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202f]/g, " ").trim().replace(/\s+/g, " ");
  if (t.length < 3) return { err: "Bir cümle yaz." };
  if (t.length > max) return { err: `En fazla ${max} karakter yazabilirsin.` };
  if (/(https?:|www\.|\.com|\.net|\.org|\.tr\b|@|t\.me|\d[\d\s().-]{6,}\d)/i.test(t)) return { err: "Bağlantı, e-posta ya da telefon numarası yazılamaz." };
  if (/(^|[^a-zçğıöşü])göt($|[^a-zçğıöşü])/i.test(t)) return { err: "Bu cümle paylaşılamıyor. Lütfen başka sözcüklerle yaz." };
  const words = fold(t).split(/[^a-z]+/).filter(Boolean);
  for (const w of words) if (BAD_EXACT.includes(w) || BAD_PREFIX.some(p => w.startsWith(p))) return { err: "Bu cümle paylaşılamıyor. Lütfen başka sözcüklerle yaz." };
  return { t };
}
