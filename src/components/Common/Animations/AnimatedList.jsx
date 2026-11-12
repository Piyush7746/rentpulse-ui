import React from 'react';

const AnimatedList = ({
    children,
    className = '',
    staggerDelay = 0.08
}) => {
    return (
        <div className={className}>
            {React.Children.map(children, (child, index) => {
                if (!React.isValidElement(child)) return child;
                return (
                    <div
                        className="animate-slide-up transition-all duration-500 fill-mode-backwards"
                        style={{ animationDelay: `${index * staggerDelay}s` }}
                    >
                        {child}
                    </div>
                );
            })}
        </div>
    );
};

export default AnimatedList;
