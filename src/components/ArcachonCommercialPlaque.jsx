import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { AlmaLogo } from './ui.jsx';
import { euro } from '../data/store.js';

export default function ArcachonCommercialPlaque({ e, variant = 'hero', className = '' }) {
  const price = e?.pricePerPerson || 350;
  const klarna3x = (Math.round((price / 3) * 100) / 100).toLocaleString('fr-FR');

  return (
    <div className={`arca-commercial-card arca-card-${variant} ${className}`} aria-label="Offre Flash Bassin d’Arcachon">
      <div className="acc-left">
        <div className="acc-badge-row">
          <span className="acc-badge">
            <Sparkles size={13} className="acc-spark" /> OFFRE FLASH · CADEAU DE NOËL · Plus que 4 places sur 8
          </span>
          <span className="acc-alma-pill">
            <span className="acc-alma-text">Payable en 3 fois sans frais avec</span>
            <AlmaLogo height={16} />
          </span>
        </div>

        <div className="acc-main-pitch">
          <div className="acc-hook-title">
            Offre Flash — Votre week-end tout compris à <strong className="acc-deposit-val">{price} €</strong> (ou 3 × {klarna3x} €)
          </div>
          <div className="acc-price-block">
            <span className="acc-sub-label">Détente au féminin · Dernières places :</span>
            <strong className="acc-current-price">{euro(price)}</strong>
            <span className="acc-per-person">/ personne</span>
            <span className="acc-included-note">
              (Lieu d’exception avec jacuzzi &amp; sauna, cours de yoga, cercle de femmes, activités &amp; tranquille reconnexion)
            </span>
          </div>
        </div>
      </div>

      <div className="acc-right">
        <Link to="/reserver/arcachon-entre-femmes" className="acc-cta-btn">
          <span className="acc-cta-main">Je réserve ma place</span>
          <span className="acc-cta-sub">En 1 fois (CB) ou 3 fois avec Klarna</span>
          <ArrowRight size={18} className="acc-cta-arrow" />
        </Link>
        <div className="acc-reassurance-list">
          <span><ShieldCheck size={13} /> Paiement 100% sécurisé</span>
          <span><Users size={13} /> Petit groupe intimiste</span>
        </div>
      </div>
    </div>
  );
}
