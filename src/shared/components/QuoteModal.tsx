import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Send, CheckCircle2, FileText, Download, MessageCircle } from "lucide-react";
import { store } from "../../database/store";
import { BRAND_CONFIG } from "../../config/constants";
import { PoleType } from "../contracts/types";
import { exportQuotePDF } from "../../lib/pdfGenerator";
import { generateQuoteWhatsAppMsg, redirectToWhatsAppPayment } from "../utils/whatsappHelper";

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPole?: PoleType;
  defaultServiceTitle?: string;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({
  isOpen,
  onClose,
  defaultPole = "SOLUTIONS_NUMERIQUES",
  defaultServiceTitle = "Développement Application Sur-Mesure",
}) => {
  const [pole, setPole] = useState<PoleType>(defaultPole);
  const [serviceTitle, setServiceTitle] = useState<string>(defaultServiceTitle);
  const [description, setDescription] = useState<string>("");
  const [budgetFCFA, setBudgetFCFA] = useState<number>(500000);
  const [region, setRegion] = useState<string>("Dakar");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [quoteCreated, setQuoteCreated] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/quotes/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: store.currentUser.id,
          userName: store.currentUser.fullName,
          userPhone: store.currentUser.phone,
          pole,
          serviceTitle,
          description,
          region,
          budgetFCFA,
        }),
      });

      const data = await res.json();
      setIsSubmitting(false);

      if (data.success) {
        store.addQuote({
          id: data.quoteId,
          userId: store.currentUser.id,
          userName: store.currentUser.fullName,
          userPhone: store.currentUser.phone,
          pole,
          serviceTitle,
          description,
          region,
          budgetFCFA,
          status: "EN_ATTENTE",
          createdAt: new Date().toISOString(),
        });
        setQuoteCreated(data.quoteId);
      }
    } catch (err) {
      setIsSubmitting(false);
      alert("Erreur lors de la soumission de la demande.");
    }
  };

  const handleExportPDF = (quoteRefId?: string) => {
    exportQuotePDF({
      id: quoteRefId || `DEV-${Math.floor(100000 + Math.random() * 900000)}`,
      reference: quoteRefId,
      pole,
      serviceTitle,
      description: description || "Demande de devis sur-mesure pour projet technique SEN AURA TECH.",
      region,
      budgetFCFA,
      userName: store.currentUser.fullName,
      userPhone: store.currentUser.phone,
      userEmail: store.currentUser.email,
    });
  };

  return createPortal(
    <div
      id="quote-modal-backdrop"
      className="fixed inset-0 z-[100000] flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 select-none"
    >
      <div 
        id="quote-modal-card"
        className="relative w-full max-w-lg bg-slate-900 border border-amber-500/30 text-slate-100 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden shrink-0 animate-in zoom-in-95 duration-200"
      >
        
        {/* Header */}
        <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-100">Demande de Devis Gratuite</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">SEN AURA TECH • Devis instantané & validation sous 24h</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-3.5 sm:p-5">
          {quoteCreated ? (
            <div className="text-center py-4 sm:py-6 space-y-3">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <h4 className="text-base sm:text-lg font-bold text-white">Demande Enregistrée !</h4>
              <p className="text-xs sm:text-sm text-slate-300">
                Référence devis : <span className="font-mono text-amber-400 font-bold">{quoteCreated}</span>
              </p>
              <p className="text-[11px] sm:text-xs text-slate-400 max-w-sm mx-auto">
                Un chef de projet du pôle <span className="text-amber-300 font-semibold">{pole.replace(/_/g, " ")}</span> analysera votre demande et vous contactera au <span className="text-slate-200 font-mono">{store.currentUser.phone}</span>.
              </p>
              
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const waMsg = generateQuoteWhatsAppMsg({
                      quoteId: quoteCreated,
                      serviceTitle,
                      pole: pole.replace(/_/g, " "),
                      clientName: store.currentUser.fullName,
                      clientPhone: store.currentUser.phone,
                      budgetFCFA,
                      region,
                    });
                    redirectToWhatsAppPayment(waMsg);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black text-xs uppercase flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Envoyer sur WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportPDF(quoteCreated)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all border border-slate-700"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuoteCreated(null);
                    onClose();
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 font-bold text-xs transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3">
              {/* Pôle selection */}
              <div className="space-y-1">
                <label className="text-[11px] sm:text-xs font-semibold text-slate-300">Pôle d'intervention</label>
                <select
                  value={pole}
                  onChange={(e) => setPole(e.target.value as PoleType)}
                  className="w-full px-3 py-1.5 sm:py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500"
                >
                  <option value="SOLUTIONS_NUMERIQUES">Pôle 1 : Solutions Numériques (Web, Mobile, IA, DevOps)</option>
                  <option value="INFRASTRUCTURES_TECHNIQUES">Pôle 2 : Infrastructures Techniques (Caméras, Fibre, Solaire)</option>
                  <option value="CONSEIL">Pôle 3 : Conseil & Audit SI</option>
                  <option value="ACADEMY">Pôle 4 : Academy & Formation Sur-Mesure</option>
                  <option value="MARKETPLACE">Pôle 5 : Prestation Professionnel Dédié</option>
                </select>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="text-[11px] sm:text-xs font-semibold text-slate-300">Intitulé du projet / Besoin</label>
                <input
                  type="text"
                  required
                  value={serviceTitle}
                  onChange={(e) => setServiceTitle(e.target.value)}
                  className="w-full px-3 py-1.5 sm:py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500"
                  placeholder="Ex: Création d'application mobile Flutter pour livraison"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[11px] sm:text-xs font-semibold text-slate-300">Description détaillée / Cahier des charges succinct</label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-1.5 sm:py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500 resize-none"
                  placeholder="Précisez vos fonctionnalités, objectifs et contraintes techniques..."
                />
              </div>

              {/* Grid: Region & Budget */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] sm:text-xs font-semibold text-slate-300">Région d'exécution</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-1.5 sm:py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500"
                  >
                    {BRAND_CONFIG.regions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] sm:text-xs font-semibold text-slate-300">Budget estimé (FCFA)</label>
                  <input
                    type="number"
                    step={50000}
                    value={budgetFCFA}
                    onChange={(e) => setBudgetFCFA(Number(e.target.value))}
                    className="w-full px-3 py-1.5 sm:py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Submit & PDF Preview */}
              <div className="grid grid-cols-2 gap-2.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => handleExportPDF()}
                  className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 border border-amber-500/30 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="truncate">Générer Devis PDF</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2.5 px-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isSubmitting ? (
                    <span>Transmission...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span className="truncate">Soumettre Devis</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
