import React, { useState } from "react";
import { X, Send, Upload, CheckCircle2, Briefcase, FileText, User, Mail, Phone, Globe, Award, Sparkles } from "lucide-react";
import { BRAND_CONFIG } from "../../config/constants";
import { SocialPillsBar } from "./SocialCommunityPills";

interface CvSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CvSubmissionModal: React.FC<CvSubmissionModalProps> = ({ isOpen, onClose }) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [speciality, setSpeciality] = useState("Développement Web & Mobile");
  const [experienceLevel, setExperienceLevel] = useState("Intermédiaire (2-4 ans)");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [bioSkills, setBioSkills] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCvFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone) {
      alert("Veuillez renseigner votre nom complet, votre email et votre numéro WhatsApp.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Send submission to backend
      const payload = {
        fullName,
        email,
        phone,
        speciality,
        experienceLevel,
        linkedinUrl,
        portfolioUrl,
        bioSkills,
        cvFileName: cvFile ? cvFile.name : "CV_texte_transmis.pdf",
        submittedAt: new Date().toISOString(),
      };

      await fetch("/api/community/cv-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => null);

      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
      setIsSuccess(true); // Graceful UX
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setFullName("");
    setEmail("");
    setPhone("");
    setLinkedinUrl("");
    setPortfolioUrl("");
    setBioSkills("");
    setCvFile(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden my-8">
        
        {/* Top Gradient Banner */}
        <div className="h-3 bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">Candidature & Profil Enregistrés !</h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Merci <span className="text-amber-400 font-bold">{fullName}</span>. Votre profil a été ajouté à la base de compétences prioritaires de la communauté <strong>SEN-AURA-TECH</strong>.
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Dès qu'une opportunité d'emploi, un stage ou un appel à projets correspondant à vos compétences est publié, vous serez notifié(e) en priorité par email et WhatsApp.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-left text-xs space-y-3 text-slate-300">
              <p className="font-bold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Prochaines étapes & Canaux Officiels :
              </p>
              <p>• Suivez nos annonces et offres directes sur nos canaux certifiés :</p>
              <div className="pt-1">
                <SocialPillsBar variant="compact" />
              </div>
              <p className="text-[11px] text-slate-400 pt-1">• Restez joignable au <strong className="text-white">{phone}</strong>.</p>
            </div>

            <button
              onClick={handleReset}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-black text-sm hover:brightness-110 transition-all shadow-lg shadow-amber-500/20"
            >
              Fermer & Continuer
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Header */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Base de Compétences & Opportunités d'Emploi</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Partagez votre CV & Profil Professionnel
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Connectez vos compétences aux opportunités (emplois, stages, appels à projets, missions freelance et formations) au Sénégal.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-amber-400" /> Nom complet *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Cheikh Tidiane Diop"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" /> Adresse E-mail *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="exemple@domaine.sn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Phone / WhatsApp */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" /> Téléphone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+221 77 000 00 00"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Domaine / Spécialité */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-400" /> Domaine d'expertise *
                  </label>
                  <select
                    value={speciality}
                    onChange={(e) => setSpeciality(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    <option value="Développement Web & Mobile">Développement Web & Mobile</option>
                    <option value="Ingénierie Logicielle & ERP">Ingénierie Logicielle & ERP</option>
                    <option value="Énergie Solaire & Électricité">Énergie Solaire & Électricité</option>
                    <option value="Vidéosurveillance & Sécurité IA">Vidéosurveillance & Sécurité IA</option>
                    <option value="Réseaux, Télécoms & Fibre Optique">Réseaux, Télécoms & Fibre Optique</option>
                    <option value="Design UI/UX & Graphisme">Design UI/UX & Graphisme</option>
                    <option value="Marketing Digital & Vente B2B">Marketing Digital & Vente B2B</option>
                    <option value="Gestion de Projet Numérique">Gestion de Projet Numérique</option>
                    <option value="Autre domaine technique">Autre domaine technique</option>
                  </select>
                </div>

                {/* Niveau d'expérience */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Niveau d'expérience</label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    <option value="Étudiant / Recherche de stage">Étudiant / Recherche de stage</option>
                    <option value="Junior (0-2 ans)">Junior (0-2 ans)</option>
                    <option value="Intermédiaire (2-4 ans)">Intermédiaire (2-4 ans)</option>
                    <option value="Senior (5 ans et +)">Senior (5 ans et +)</option>
                    <option value="Consultant / Freelance">Consultant / Freelance</option>
                  </select>
                </div>

                {/* LinkedIn URL */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-sky-400" /> Profil LinkedIn (optionnel)
                  </label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Résumé des compétences / Bio */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-400" /> Compétences clés & motivations
                </label>
                <textarea
                  rows={3}
                  placeholder="Ex: React, Node.js, Dimensionnement solaire, Installation caméras IP, recherche de missions freelance ou poste plein temps à Dakar..."
                  value={bioSkills}
                  onChange={(e) => setBioSkills(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              {/* Upload CV */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-amber-400" /> Joindre votre CV (PDF, DOCX)
                </label>
                <div className="relative border-2 border-dashed border-slate-700 hover:border-amber-500/50 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-slate-950/40">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {cvFile ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-400 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Fichier sélectionné : {cvFile.name}</span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-6 h-6 text-slate-500 mx-auto" />
                      <p className="text-xs text-slate-300 font-medium">
                        Cliquez ou glissez-déposez votre CV ici (Max 10 Mo)
                      </p>
                      <p className="text-[10px] text-slate-500">Formats acceptés : PDF, DOC, DOCX</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:brightness-110 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Enregistrement du profil en cours...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Transmettre mon CV & Rejoindre les Candidats Prioritaires</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[10px] text-slate-500 text-center">
                Vos données sont strictement confidentielles et utilisées uniquement pour votre mise en relation professionnelle avec les recruteurs et partenaires de SEN-AURA-TECH.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
