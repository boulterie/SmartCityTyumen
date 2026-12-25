import { CityImage } from './CityImage';

import React, { useEffect, useState } from 'react';
import { ApiService } from '../services/api';
import { Member } from '../types';

export const WorkingCommitteePage: React.FC = () => {
    const [members, setMembers] = useState<Member[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        ApiService.getManagementStructure().then(data => {
            setMembers(data.committee);
            setLoading(false);
        });
    }, []);

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 ">
            <h2 className="text-3xl font-bold text-paper mb-10">Рабочий комитет</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-20">
                {loading ? [1,2,3,4].map(i => <div key={i} className="aspect-square bg-paper/5 animate-pulse"></div>) :
                members.map((m) => (
                    <div key={m.id} className="member">
                        <div className="portrait ">
                             <CityImage portrait src={m.imageUrl} className="w-full h-full object-cover" alt={m.name} />
                        </div>
                        <h4 className="font-bold text-paper text-lg leading-tight mb-2">{m.name}</h4>
                        <p className="text-mist text-sm">{m.role}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};
