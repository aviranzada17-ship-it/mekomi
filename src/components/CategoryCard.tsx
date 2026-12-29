import { Link } from "react-router-dom";
import type { Category } from "../types";
import { imageForCategory } from "../lib/categoryImages";

export function CategoryCard({ category, count }: { category: Category; count: number }) {
  return (
    <Link
      to={`/search?category=${category.id}`}
      className="group relative flex h-28 flex-col justify-end overflow-hidden rounded-[20px] p-3 text-white shadow-soft transition-transform duration-200 hover:-translate-y-0.5"
    >
      <img
        src={imageForCategory(category.id)}
        alt={category.name}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />
      <div className="relative z-10 text-sm font-bold leading-tight">{category.name}</div>
      <div className="relative z-10 text-xs opacity-85">{count === 0 ? "מקום לעסק ראשון" : count === 1 ? "עסק אחד" : `${count} עסקים`}</div>
    </Link>
  );
}
