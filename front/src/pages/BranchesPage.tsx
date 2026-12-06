import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Clock, Store, Check } from 'lucide-react';
import api from '../services/api';
import { Branch } from '../types';

export const BranchesPage: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await api.get('/branches');
        if (res.data.success) {
          setBranches(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load branches', err);
      }
    };
    fetchBranches();
  }, []);

  return (
    <div className="bg-[#D2CF9A] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7E3B] font-bold font-nav">
            Retail Boutiques
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#28301C]">
            Our Flagship Stores
          </h1>
          <p className="text-xs text-[#28301C]/80 font-light leading-relaxed">
            Visit our bespoke boutiques in Tashkent and Samarqand for tailored fitting sessions, online order pickups, and personalized wardrobe consultations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {branches.map((b) => (
            <div
              key={b._id}
              className="bg-[#323D25] border border-[#28301C] p-8 space-y-6 shadow-md hover:border-[#9A7E3B] transition duration-300 text-[#D2CF9A]"
            >
              <div className="w-12 h-12 rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
                <Store size={22} />
              </div>

              <div>
                <h2 className="font-serif text-xl font-bold text-[#D2CF9A]">{b.name}</h2>
                <div className="mt-3 space-y-2 text-xs text-[#D2CF9A]/85">
                  <div className="flex items-start space-x-2">
                    <MapPin size={15} className="text-[#9A7E3B] flex-shrink-0 mt-0.5" />
                    <span>{b.address}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone size={15} className="text-[#9A7E3B] flex-shrink-0" />
                    <span>{b.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock size={15} className="text-[#9A7E3B] flex-shrink-0" />
                    <span>
                      Daily: {b.workingHours.open} - {b.workingHours.close}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#28301C] space-y-2 text-xs text-[#D2CF9A]/80">
                <div className="flex items-center space-x-2">
                  <Check size={14} className="text-emerald-400" />
                  <span>Real-Time Online Order Collection</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check size={14} className="text-emerald-400" />
                  <span>On-Site Fitting & Garment Alterations</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check size={14} className="text-emerald-400" />
                  <span>Complimentary Personal Concierge</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
