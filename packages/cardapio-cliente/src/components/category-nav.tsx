"use client";

import { useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CartSheet } from "./cart-sheet";

interface Category {
  id: string;
  name: string;
}

interface CategoryNavProps {
  categories: Category[];
}

export function CategoryNav({ categories }: CategoryNavProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const handleEditItem = (cartItemId: string, productId: string) => {
    router.push(`/products/${productId}?editItemId=${cartItemId}`);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let isDown = false;
    let startX: number;
    let scrollLeft: number;

    const onMouseDown = (e: MouseEvent) => {
      isDown = true;
      el.classList.add("active:cursor-grabbing");
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };

    const onMouseLeave = () => {
      isDown = false;
      el.classList.remove("active:cursor-grabbing");
    };

    const onMouseUp = () => {
      isDown = false;
      el.classList.remove("active:cursor-grabbing");
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 2; // Multiplicador para acelerar a rolagem
      el.scrollLeft = scrollLeft - walk;
    };

    el.addEventListener("mousedown", onMouseDown);
    el.addEventListener("mouseleave", onMouseLeave);
    el.addEventListener("mouseup", onMouseUp);
    el.addEventListener("mousemove", onMouseMove);

    return () => {
      el.removeEventListener("mousedown", onMouseDown);
      el.removeEventListener("mouseleave", onMouseLeave);
      el.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  return (
    <nav className="sticky top-0 bg-background/95 backdrop-blur-sm z-30 py-2 border-b shadow-sm">
      <div className="container mx-auto px-4 flex items-center justify-between gap-4">
        <div className="flex-grow min-w-0">
          <div
            ref={scrollRef}
            className="flex items-center gap-2 overflow-x-auto pb-2 -mb-2 scrollbar-hide cursor-grab"
          >
            {categories.map((category) => (
              <a key={category.id} href={`#${category.id}`}>
                <Button variant="ghost" className="whitespace-nowrap">
                  {category.name}
                </Button>
              </a>
            ))}
          </div>
        </div>

        <div className="flex-shrink-0">
          <CartSheet onEditItem={handleEditItem} />
        </div>
      </div>
    </nav>
  );
}