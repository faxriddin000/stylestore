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
}

export const Carousel: React.FC<CarouselProps> = ({
  children,
  autoPlay = true,
  autoPlayInterval = 3500, // 3.5s smooth auto-play
  className = '',
  itemClassName = '',
  showDots = true,
  showArrows = true,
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

  // Auto-play every 3.5s with infinite loop and pause-on-hover
  useEffect(() => {
    if (!autoPlay || isHovered || isDragging || totalItems <= 1) return;

    const timer = setInterval(() => {
      const el = containerRef.current;
      if (!el) return;

      const { scrollLeft, scrollWidth, clientWidth } = el;
      const maxScroll = scrollWidth - clientWidth;

      if (scrollLeft >= maxScroll - 15) {
        // Infinite loop back to beginning smoothly
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const itemWidth = el.firstElementChild
          ? (el.firstElementChild as HTMLElement).offsetWidth + 20
          : 300;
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
      // Loop to end
      el.scrollTo({ left: maxScroll, behavior: 'smooth' });
    } else {
      const itemWidth = el.firstElementChild
        ? (el.firstElementChild as HTMLElement).offsetWidth + 20
        : 300;
      el.scrollBy({ left: -itemWidth * 1.2, behavior: 'smooth' });
    }
  };

  const scrollNext = () => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;

    if (scrollLeft >= maxScroll - 15) {
      // Loop to start
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      const itemWidth = el.firstElementChild
        ? (el.firstElementChild as HTMLElement).offsetWidth + 20
        : 300;
      el.scrollBy({ left: itemWidth * 1.2, behavior: 'smooth' });
    }
  };

  const scrollToIndex = (index: number) => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;
    const targetScroll = (index / Math.max(1, totalItems - 1)) * maxScroll;
    el.scrollTo({ left: targetScroll, behavior: 'smooth' });
  };

  // Drag / touch swipe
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
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsDragging(false);
      }}
    >
      {/* Left Navigation Arrow */}
      {showArrows && totalItems > 1 && (
        <button
          onClick={scrollPrev}
          className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#F7F2EB]/95 border border-[#DFD3C3] shadow-md flex items-center justify-center text-[#231C16] transition-all duration-300 backdrop-blur-md hover:bg-[#161311] hover:text-[#C5A46D] hover:border-[#161311] hover:scale-105 cursor-pointer opacity-90 group-hover/carousel:opacity-100"
          aria-label="Previous items"
        >
          <ChevronLeft size={20} />
        </button>
      )}

      {/* Right Navigation Arrow */}
      {showArrows && totalItems > 1 && (
        <button
          onClick={scrollNext}
          className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#F7F2EB]/95 border border-[#DFD3C3] shadow-md flex items-center justify-center text-[#231C16] transition-all duration-300 backdrop-blur-md hover:bg-[#161311] hover:text-[#C5A46D] hover:border-[#161311] hover:scale-105 cursor-pointer opacity-90 group-hover/carousel:opacity-100"
          aria-label="Next items"
        >
          <ChevronRight size={20} />
        </button>
      )}

      {/* Carousel Track */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        className={`flex overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory gap-4 sm:gap-6 py-3 px-1 ${
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
      >
        {React.Children.map(children, (child, idx) => (
          <div
            key={idx}
            className={`flex-shrink-0 snap-start transition-transform ${itemClassName}`}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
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
                    ? 'w-7 h-1.5 bg-[#8C6239]'
                    : 'w-1.5 h-1.5 bg-[#D5C7B5] hover:bg-[#A67B5B]'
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
