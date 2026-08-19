"use client";

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const linksGroup1 = [
    { name: 'Maison History', href: '/' },
    { name: 'Engagements & Quality', href: '/' },
    { name: 'Master Connoisseur Blog', href: '/' },
  ];

  const linksGroup2 = [
    { name: 'Storefront Reserves', href: '/collection' },
    { name: 'Gifts & Presentation Boxes', href: '/collection?cat=coffrets' },
    { name: 'Mother-of-Pearl Spoons', href: '/collection?cat=accessoires' },
  ];

  const addresses = [
    { location: 'PARIS BASTILLE', details: '14 Rue de Lappe, 75011 Paris, France' },
    { location: 'MADAGASCAR LAKE EDEN', details: 'Acipenser Farm, Mantasoa, Madagascar' },
    { location: 'DUBAI DOWNTOWN BOUTIQUE', details: 'Souk Al Bahar, Level 1, Downtown Dubai, UAE' },
  ];

  return (
    <footer className="bg-[#0B0B0C] border-t border-card-border/20 text-[#F5F5F3] pt-16 pb-8 px-6 relative overflow-hidden">
      
      {/* Absolute visual highlight border line */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-80" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10">
        
        {/* Brand Column */}
        <div className="md:col-span-4 space-y-4">
          <Link href="/" className="space-y-1 block">
            <span className="font-serif text-xl tracking-[0.25em] font-light text-white block uppercase leading-none">
              THE CAVIARIST
            </span>
            <span className="text-[7px] tracking-[0.45em] text-primary-gold font-mono uppercase block font-semibold">
              ROVA RÉSERVE
            </span>
          </Link>
          <p className="text-[11px] text-muted-gray leading-relaxed font-light font-sans max-w-sm">
            Maison Acipenser sturgeon reserves under private allocation. Sourced from pristine high-altitude crater waters at 1,400 meters. Dedicated to preserving the purest marine traditions.
          </p>
        </div>

        {/* Directory Columns */}
        <div className="md:col-span-4 grid grid-cols-2 gap-6 text-[10px] uppercase tracking-widest font-mono">
          <div className="space-y-4">
            <h4 className="text-primary-gold font-semibold">Maison de Prestige</h4>
            <ul className="space-y-2 text-muted-gray font-light">
              {linksGroup1.map((link, i) => (
                <li key={i}>
                  <Link href={link.href} className="hover:text-white transition-colors duration-300">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-primary-gold font-semibold">Boutique Catalogue</h4>
            <ul className="space-y-2 text-muted-gray font-light">
              {linksGroup2.map((link, i) => (
                <li key={i}>
                  <Link href={link.href} className="hover:text-white transition-colors duration-300">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Addresses & Liaison */}
        <div className="md:col-span-4 space-y-4 text-[10px] uppercase font-mono tracking-widest">
          <h4 className="text-primary-gold font-semibold">Private Ledger Locations</h4>
          <div className="space-y-3 font-light text-muted-gray">
            {addresses.map((addr, i) => (
              <div key={i} className="space-y-0.5">
                <span className="text-white font-medium text-[9px] block tracking-widest">{addr.location}</span>
                <span className="text-[9px] block text-[9px]">{addr.details}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Bottom area */}
      <div className="max-w-7xl mx-auto mt-16 pt-6 border-t border-card-border/10 flex flex-col sm:flex-row items-center justify-between text-[8px] font-mono tracking-widest text-muted-gray uppercase font-light gap-4">
        <p>© {currentYear} The Caviarist. Under exclusive license by Acipenser Inc.</p>
        <p className="flex gap-4">
          <Link href="/" className="hover:text-white transition-colors">Privacy Policy</Link>
          <span>•</span>
          <Link href="/" className="hover:text-white transition-colors">Fulfillment Terms</Link>
          <span>•</span>
          <Link href="/" className="hover:text-white transition-colors">Labelling Decree</Link>
        </p>
      </div>
    </footer>
  );
}
