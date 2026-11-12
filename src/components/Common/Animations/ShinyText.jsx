import React from 'react';

const ShinyText = ({
    text,
    disabled = false,
    speed = 5,
    className = ''
}) => {
    return (
        <span
            className={`relative inline-block overflow-hidden bg-clip-text text-transparent bg-gradient-to-r from-white via-white/80 to-white/50 ${
                disabled ? '' : 'animate-text-shine'
            } ${className}`}
            style={{
                backgroundImage: 'linear-gradient(120deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,1) 50%, rgba(255,255,255,0.6) 100%)',
                backgroundSize: '200% 100%',
                animation: disabled ? 'none' : `shine ${speed}s linear infinite`
            }}
        >
            {text}
        </span>
    );
};

export default ShinyText;
