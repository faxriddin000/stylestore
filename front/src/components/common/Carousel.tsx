import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselProps {
  children: React.ReactNode[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  className?: string;
  itemClassName?: string;
  showDots?: boolean;
  showArrows?: boolean;
  darkTheme?: boolean;
}

export const Carousel: React.FC<CarouselProps> = ({
  children,
  autoPlay = true,
  autoPlayInterval = 2800, // Reliable 2.8s continuous glide
  className = '',
  itemClassName = '',
  showDots = true,
  showArrows = true,
  darkTheme = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const totalItems = React.Children.count(children);

  const updateScrollState = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      const ratio = scrollLeft / maxScroll;
      const index = Math.min(
        totalItems - 1,
        Math.max(0, Math.round(ratio * (totalItems - 1)))
      );
      setActiveIndex(index);
    }
  }, [totalItems]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  // Continuous auto-play with pause-on-hover & infinite smooth loop
  useEffect(() => {
    if (!autoPlay || isHovered || isDragging || totalItems <= 1) return;

    const timer = setInterval(() => {
      const el = containerRef.current;
      if (!el) return;

      const { scrollLeft, scrollWidth, clientWidth } = el;
      const maxScroll = scrollWidth - clientWidth;

      if (scrollLeft >= maxScroll - 20) {
        // Smooth loop back to the beginning
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const itemWidth = el.firstElementChild
          ? (el.firstElementChild as HTMLElement).offsetWidth + 24
          : 320;
        el.scrollBy({ left: itemWidth, behavior: 'smooth' });
      }
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, isHovered, isDragging, totalItems]);

  const scrollPrev = () => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;

    if (scrollLeft <= 15) {
      el.scrollTo({ left: maxScroll, behavior: 'smooth' });
    } else {
      const itemWidth = el.firstElementChild
        ? (el.firstElementChild as HTMLElement).offsetWidth + 24
        : 320;
      el.scrollBy({ left: -itemWidth, behavior: 'smooth' });
    }
  };

  const scrollNext = () => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;

    if (scrollLeft >= maxScroll - 15) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      const itemWidth = el.firstElementChild
        ? (el.firstElementChild as HTMLElement).offsetWidth + 24
        : 320;
      el.scrollBy({ left: itemWidth, behavior: 'smooth' });
    }
  };

  const scrollToIndex = (index: number) => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;
    const targetScroll = (index / (totalItems - 1)) * maxScroll;
    el.scrollTo({ left: targetScroll, behavior: 'smooth' });
  };

  // Drag & Swipe handling
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = containerRef.current;
    if (!el) return;
    setIsDragging(true);
    setStartX(e.pageX - el.offsetLeft);
    setScrollLeft(el.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startX) * 1.4;
    el.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  return (
    <div
      className={`relative group/carousel ${className}`}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsDragging(false);
      }}
    >
      {/* Left Navigation Arrow in Antique Brushed Gold */}
      {showArrows && totalItems > 1 && (
        <button
          onClick={scrollPrev}
          className={`absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full border shadow-lg flex items-center justify-center transition-all duration-300 backdrop-blur-md hover:scale-105 cursor-pointer opacity-90 group-hover/carousel:opacity-100 ${
            darkTheme
              ? 'bg-[#323D25] text-[#9A7E3B] border-[#9A7E3B] hover:bg-[#9A7E3B] hover:text-[#28301C]'
              : 'bg-[#28301C] text-[#9A7E3B] border-[#9A7E3B] hover:bg-[#9A7E3B] hover:text-[#28301C]'
          }`}
          aria-label="Previous items"
        >
          <ChevronLeft size={22} />
        </button>
      )}

      {/* Right Navigation Arrow in Antique Brushed Gold */}
      {showArrows && totalItems > 1 && (
        <button
          onClick={scrollNext}
          className={`absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full border shadow-lg flex items-center justify-center transition-all duration-300 backdrop-blur-md hover:scale-105 cursor-pointer opacity-90 group-hover/carousel:opacity-100 ${
            darkTheme
              ? 'bg-[#323D25] text-[#9A7E3B] border-[#9A7E3B] hover:bg-[#9A7E3B] hover:text-[#28301C]'
              : 'bg-[#28301C] text-[#9A7E3B] border-[#9A7E3B] hover:bg-[#9A7E3B] hover:text-[#28301C]'
          }`}
          aria-label="Next items"
        >
          <ChevronRight size={22} />
        </button>
      )}

      {/* Carousel Track */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        className={`flex overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory gap-5 sm:gap-6 py-3 px-1 ${
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
      >
        {React.Children.map(children, (child, idx) => (
          <div
            key={idx}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`flex-shrink-0 snap-start transition-transform ${itemClassName}`}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Pagination Indicators in Gold */}
      {showDots && totalItems > 1 && (
        <div className="flex items-center justify-center space-x-2 pt-6">
          {Array.from({ length: Math.min(totalItems, 6) }).map((_, idx) => {
            const isActive =
              Math.round((activeIndex / (totalItems - 1)) * (Math.min(totalItems, 6) - 1)) === idx;
            return (
              <button
                key={idx}
                onClick={() =>
                  scrollToIndex(
                    Math.round((idx / (Math.min(totalItems, 6) - 1)) * (totalItems - 1))
                  )
                }
                className={`transition-all duration-300 rounded-full ${
                  isActive
                    ? 'w-7 h-1.5 bg-[#9A7E3B]'
                    : darkTheme
                    ? 'w-1.5 h-1.5 bg-[#D2CF9A]/30 hover:bg-[#9A7E3B]'
                    : 'w-1.5 h-1.5 bg-[#28301C]/30 hover:bg-[#9A7E3B]'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
