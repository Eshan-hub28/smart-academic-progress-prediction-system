import React from 'react';
import { cn } from '../../utils/cn';

const StatusBadge = ({ status, type = 'result', className }) => {
    const getStyles = () => {
        if (type === 'result') {
            if (status === 'Pass') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            if (status === 'Fail') return 'bg-red-100 text-red-700 border-red-200';
            return 'bg-slate-100 text-slate-700 border-slate-200';
        }
        if (type === 'arrear') {
            return status ? 'bg-red-100 text-red-700 border-red-200' : 'bg-emerald-100 text-emerald-700 border-emerald-200';
        }
        return '';
    };

    const getLabel = () => {
        if (type === 'arrear') return status ? 'Arrear' : 'Clear';
        return status;
    }

    return (
        <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium border", getStyles(), className)}>
            {getLabel()}
        </span>
    );
};

export default StatusBadge;
