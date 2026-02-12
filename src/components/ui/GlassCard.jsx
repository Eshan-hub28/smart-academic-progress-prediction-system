import React from 'react';
import { cn } from '../../utils/cn';

const GlassCard = ({ children, className }) => {
    return (
        <div className={cn("glass-card p-6", className)}>
            {children}
        </div>
    );
};

export default GlassCard;
