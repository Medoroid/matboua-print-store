export type Category = {
  slug: string;
  name: string;
  description: string;
  image: string;
  accent: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAt?: number;
  description: string;
  image: string;
  images: string[];
  tags: string[];
  customizable: boolean;
  options?: { name: string; values: string[] }[];
  badge?: string;
};

export const categories: Category[] = [
  {
    slug: "gifts-decor",
    name: "هدايا وديكور",
    description: "تابلوهات، مجات، تيشيرتات وميداليات بطابعك الخاص.",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1200&auto=format&fit=crop",
    accent: "var(--magenta)",
  },
  {
    slug: "print-on-demand",
    name: "اطبع حسب طلبك",
    description: "ارفع تصميمك أو فكرتك، ونطبعه على المنتج اللي تختاره.",
    image: "https://images.unsplash.com/photo-1562408590-e32931084e23?q=80&w=1200&auto=format&fit=crop",
    accent: "var(--gold)",
  },
  {
    slug: "planners",
    name: "أجندات ومنظمات",
    description: "أجندات يومية وسنوية بتصميم أنيق يرافق خططك.",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1200&auto=format&fit=crop",
    accent: "var(--ink)",
  },
  {
    slug: "gift-boxes",
    name: "صناديق الهدايا",
    description: "صناديق منسقة جاهزة للإهداء، بتفاصيل تفرح.",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop",
    accent: "var(--magenta)",
  },
];

export const products: Product[] = [
  {
    id: "p1",
    slug: "agenda-2026-classic",
    name: "أجندة 2026 الكلاسيكية",
    category: "planners",
    price: 320,
    compareAt: 380,
    description: "أجندة سنوية بغلاف مقوى مطبوع بجودة عالية، ورق 100 جرام، تخطيط أسبوعي وشهري. قابلة لتخصيص الاسم على الغلاف.",
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1531346878377-a5be20888e57?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["أجندة", "تخصيص"],
    customizable: true,
    options: [{ name: "لون الغلاف", values: ["بنفسجي", "أسود", "بيج"] }],
    badge: "الأكثر طلبًا",
  },
  {
    id: "p2",
    slug: "mug-custom-photo",
    name: "مج بصورة من اختيارك",
    category: "gifts-decor",
    price: 180,
    description: "مج سيراميك عالي الجودة، طباعة حرارية ثابتة الألوان. اطبع صورتك أو رسالتك.",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["مج", "طباعة حسب الطلب"],
    customizable: true,
    options: [{ name: "النوع", values: ["عادي", "سحري (يتغير بالحرارة)"] }],
    badge: "اطبع صورتك",
  },
  {
    id: "p3",
    slug: "tshirt-print",
    name: "تيشيرت قطن بطباعة مخصصة",
    category: "gifts-decor",
    price: 350,
    description: "تيشيرت قطن 100% مريح، طباعة DTF ألوان ثابتة لا تتشقق. صمم التيشيرت بطريقتك.",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["تيشيرت", "ملابس"],
    customizable: true,
    options: [
      { name: "المقاس", values: ["S", "M", "L", "XL", "XXL"] },
      { name: "اللون", values: ["أبيض", "أسود", "بيج"] },
    ],
  },
  {
    id: "p4",
    slug: "canvas-frame",
    name: "تابلوه كانفس مطبوع",
    category: "gifts-decor",
    price: 450,
    compareAt: 520,
    description: "تابلوه كانفس مشدود على إطار خشبي، طباعة عالية الدقة بألوان حية. مقاسات متعددة.",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["تابلوه", "ديكور"],
    customizable: true,
    options: [{ name: "المقاس", values: ["30x40 سم", "40x60 سم", "50x70 سم"] }],
    badge: "جديد",
  },
  {
    id: "p5",
    slug: "metal-keychain",
    name: "ميدالية معدن محفورة",
    category: "gifts-decor",
    price: 120,
    description: "ميدالية معدن بلمعة أنيقة، حفر ليزر لاسم أو تاريخ مميز. هدية صغيرة بمعنى كبير.",
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["ميدالية", "هدايا"],
    customizable: true,
    options: [{ name: "الشكل", values: ["دائري", "قلب", "مستطيل"] }],
  },
  {
    id: "p6",
    slug: "gift-box-curated",
    name: "صندوق هدية منسّق",
    category: "gift-boxes",
    price: 650,
    description: "صندوق هدية فاخر يضم مج مطبوع، ميدالية، وكارت معايدة بتصميمك. تغليف جاهز للإهداء.",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["بوكس", "هدية"],
    customizable: true,
    options: [{ name: "المناسبة", values: ["عيد ميلاد", "ذكرى", "تخرج", "شركة"] }],
    badge: "هدية جاهزة",
  },
  {
    id: "p7",
    slug: "hoodie-print",
    name: "هودي بطباعة Premium",
    category: "print-on-demand",
    price: 620,
    description: "هودي ميلتون تقيل، طباعة DTF عالية الثبات. ارفع تصميمك وخليه حقيقة.",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["هودي", "ملابس", "POD"],
    customizable: true,
    options: [
      { name: "المقاس", values: ["M", "L", "XL", "XXL"] },
      { name: "اللون", values: ["أسود", "كحلي", "رمادي"] },
    ],
  },
  {
    id: "p8",
    slug: "stickers-pack",
    name: "باك ستيكرز مطبوع",
    category: "print-on-demand",
    price: 90,
    description: "مجموعة ستيكرات فينيل مقاومة للماء، قص حسب الشكل. مثالية للابتوب والزجاجات.",
    image: "https://images.unsplash.com/photo-1572375992501-4b0892d50c69?q=80&w=1200&auto=format&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1572375992501-4b0892d50c69?q=80&w=1200&auto=format&fit=crop",
    ],
    tags: ["ستيكرز", "طباعة"],
    customizable: true,
    options: [{ name: "العدد", values: ["10 قطع", "25 قطعة", "50 قطعة"] }],
  },
];

export function getProductBySlug(slug: string) {
  return products.find((p) => p.slug === slug || p.id === slug);
}
export function getProductsByCategory(slug: string) {
  return products.filter((p) => p.category === slug);
}
export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}
export function formatPrice(n: number) {
  return `${n} ج.م`;
}
