import type { CSSProperties } from "react";
import {
  BookOpen,
  Coffee,
  Frame,
  Gift,
  Image as ImageIcon,
  Medal,
  Shirt,
  Sparkles,
  Star,
} from "lucide-react";
import type { Brand, Category } from "@/lib/api";

const accents: Record<string, string> = {
  ink: "#150B24",
  ink2: "#241436",
  ink3: "#33204A",
  violet: "#6D28D9",
  violetDeep: "#4C1D95",
  violetSoft: "#EDE4FF",
  lavender: "#D890F0",
  gold: "#F2CE73",
  amber: "#F0A878",
  blush: "#E23C8E",
  pinkDeep: "#A81B5E",
  paper: "#FAF7F2",
};

const markIcons: Record<string, typeof Frame> = {
  frame: Frame,
  frames: Frame,
  image: ImageIcon,
  mug: Coffee,
  shirt: Shirt,
  hoodie: Shirt,
  medal: Medal,
  book: BookOpen,
  box: Gift,
  card: Gift,
  spark: Sparkles,
};

function accentColor(accent?: string, brand?: Brand | null) {
  if (brand && !accent) return accents.violet;
  return accents[accent || ""] || accents.violet;
}

export function ProductVisual({
  mark,
  accent,
  label,
  brand,
  className = "",
}: {
  mark?: string;
  accent?: string;
  label?: string;
  brand?: Brand | null;
  className?: string;
}) {
  const color = accentColor(accent, brand);
  const Icon = markIcons[mark || ""] || Sparkles;
  const style = {
    "--art-accent": color,
    "--art-ink": "#150B24",
    "--art-paper": "#FAF7F2",
  } as CSSProperties;

  return (
    <div className={`product-art ${className}`} style={style} aria-hidden="true">
      <div className="product-art-grid" />
      <div className="product-art-glow" />
      <div className="product-art-frame">
        <Icon className="product-art-icon" strokeWidth={1.25} />
        <span className="product-art-caption">
          {label || (brand?.name ? `${brand.name.toUpperCase()} · PRINT STUDIO` : "PRINT STUDIO")}
        </span>
      </div>
      <Star className="product-art-star product-art-star-one" size={13} fill="currentColor" />
      <Star className="product-art-star product-art-star-two" size={9} fill="currentColor" />
    </div>
  );
}

export function CategoryVisual({
  category,
  brand,
  className = "",
}: {
  category: Category;
  brand?: Brand | null;
  className?: string;
}) {
  const mark = category.kind === "stock" ? "spark" : category.kind === "mixed" ? "box" : "frame";
  const accent = category.kind === "stock" ? "gold" : category.kind === "mixed" ? "blush" : "violet";
  return (
    <ProductVisual
      mark={mark}
      accent={accent}
      label={category.nameEn.toUpperCase()}
      brand={brand}
      className={className}
    />
  );
}

export function PaletteArt({
  palette,
  categorySlug,
  title,
  brand,
  className = "",
}: {
  palette: string[];
  categorySlug?: string;
  title?: string;
  brand?: Brand | null;
  className?: string;
}) {
  const [first = "#150B24", second = "#6D28D9", third = "#F2CE73"] = palette;
  const Icon = markIcons[categorySlug || ""] || Sparkles;
  const style = {
    "--p-one": first,
    "--p-two": second,
    "--p-three": third,
  } as CSSProperties;

  return (
    <div className={`palette-art ${className}`} style={style} aria-hidden="true">
      <div className="palette-art-orbit" />
      <div className="palette-art-dots" />
      <div className="palette-art-center">
        <Icon size={28} strokeWidth={1.4} />
        {title ? <span>{title}</span> : null}
      </div>
      <div className="palette-art-footer">
        <span>{brand?.name || "PRINT STUDIO"}</span>
        <span>✦</span>
      </div>
    </div>
  );
}
