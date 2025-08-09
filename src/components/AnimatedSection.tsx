import React, { ReactNode } from 'react';
import { useIntersectionObserver } from '../hooks/useAnimations';

interface AnimatedSectionProps {
    children: ReactNode;
    className?: string;
    animationType?: 'fadeInUp' | 'fadeInLeft' | 'fadeInRight' | 'scaleIn' | 'slideInUp';
    delay?: number;
    threshold?: number;
}

const AnimatedSection: React.FC<AnimatedSectionProps> = ({
    children,
    className = '',
    animationType = 'fadeInUp',
    delay = 0,
    threshold = 0.1
}) => {
    const [ref, isIntersecting] = useIntersectionObserver(threshold);

    const getAnimationClass = () => {
        const baseClass = 'transition-all duration-1000 ease-out';

        if (!isIntersecting) {
            switch (animationType) {
                case 'fadeInUp':
                    return `${baseClass} opacity-0 translate-y-12`;
                case 'fadeInLeft':
                    return `${baseClass} opacity-0 -translate-x-12`;
                case 'fadeInRight':
                    return `${baseClass} opacity-0 translate-x-12`;
                case 'scaleIn':
                    return `${baseClass} opacity-0 scale-95`;
                case 'slideInUp':
                    return `${baseClass} opacity-0 translate-y-24`;
                default:
                    return `${baseClass} opacity-0 translate-y-12`;
            }
        }

        return `${baseClass} opacity-100 translate-y-0 translate-x-0 scale-100`;
    };

    return (
        <div
            ref={ref as React.RefObject<HTMLDivElement>}
            className={`${getAnimationClass()} ${className}`}
            style={{
                transitionDelay: `${delay}ms`
            }}
        >
            {children}
        </div>
    );
};

export default AnimatedSection;
