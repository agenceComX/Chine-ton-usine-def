import React from 'react';
import { useIntersectionObserver, useCountUp } from '../hooks/useAnimations';

interface AnimatedCounterProps {
    end: number;
    duration?: number;
    prefix?: string;
    suffix?: string;
    className?: string;
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
    end,
    duration = 2000,
    prefix = '',
    suffix = '',
    className = ''
}) => {
    const [ref, isIntersecting] = useIntersectionObserver(0.1);
    const count = useCountUp(end, duration, isIntersecting);

    return (
        <span
            ref={ref as React.RefObject<HTMLSpanElement>}
            className={className}
        >
            {prefix}{count.toLocaleString()}{suffix}
        </span>
    );
};

export default AnimatedCounter;
