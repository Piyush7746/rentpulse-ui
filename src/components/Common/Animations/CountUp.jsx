import React, { useEffect, useState } from 'react';

const CountUp = ({
    to,
    from = 0,
    duration = 1.5,
    prefix = '',
    suffix = '',
    decimals = 0,
    className = ''
}) => {
    const [count, setCount] = useState(from);

    useEffect(() => {
        // Extract numeric value if string with formatting (e.g., "$1,200" or "95%")
        let numericTo = typeof to === 'number' ? to : parseFloat(String(to).replace(/[^0-9.-]+/g, ''));
        if (isNaN(numericTo)) numericTo = 0;

        let startTimestamp = null;
        let animationFrameId;

        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
            
            // Ease out cubic function for smooth deceleration
            const easeOutProgress = 1 - Math.pow(1 - progress, 3);
            
            const currentCount = from + (numericTo - from) * easeOutProgress;
            setCount(currentCount);

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(step);
            }
        };

        animationFrameId = requestAnimationFrame(step);

        return () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
        };
    }, [to, from, duration]);

    const formattedValue = count.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });

    return (
        <span className={className}>
            {prefix}{formattedValue}{suffix}
        </span>
    );
};

export default CountUp;
