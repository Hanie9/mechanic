const photos: { test: RegExp; src: string }[] = [
  { test: /206/, src: "/cars/206.jpg" },
  { test: /پراید|pride/, src: "/cars/pride.jpg" },
  { test: /تیبا|tiba/, src: "/cars/tiba.jpg" },
  { test: /دنا|dena/, src: "/cars/dena.jpg" },
  { test: /تارا|tara/, src: "/cars/tara.jpg" },
  { test: /شاهین|shahin/, src: "/cars/shahin.jpg" },
  { test: /کوییک|کویک|quik|quick/, src: "/cars/quick.jpg" },
  { test: /سمند|samand/, src: "/cars/samand.jpg" },
  { test: /ال90|تندر|لوگان|logan|l90/, src: "/cars/l90.jpg" },
  { test: /هایما|haima/, src: "/cars/haima.jpg" },
];

export function carPhoto(model: string): string | null {
  const text = model
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/\s+/g, "");
  if (!text) return null;
  return photos.find((item) => item.test.test(text))?.src ?? null;
}
