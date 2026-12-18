import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type {
  Language,
  MeetingRecord,
  OrderRecord,
  ProfileType,
  UserProfile,
} from '../types';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  loginWithEmail,
  logoutUser,
  OperationType,
  registerWithEmail,
  requestPasswordReset,
  resendVerification,
  signInWithGoogle,
} from '../firebase';
import {
  buildGoogleCalendarUrl,
  dispatchTransactionalEmail,
  downloadIcsFile,
  generateOrderInvoicePdf,
} from '../utils/exports';

const PROFILE_OPTIONS: { id: ProfileType; fr: string; en: string }[] = [
  { id: 'investor', fr: 'Investisseur (Particulier / Société)', en: 'Investor (Individual / Corp)' },
  { id: 'commercial', fr: 'Commercial / Porteur de Projet Agricole', en: 'Agri Sales / Project Owner' },
  { id: 'technician', fr: 'Technicien (Irrigation, Agronomie, Serres)', en: 'Specialist Technician' },
  { id: 'labor_agency', fr: 'Société d’Intermédiation (Ouvriers)', en: 'Labor Agency (Workers)' },
  { id: 'transporter', fr: 'Transporteur Logistique (Carte grise & Permis)', en: 'Logistics Transporter' },
  { id: 'custom', fr: 'Autre Profil Personnalisé', en: 'Custom Stakeholder Profile' },
];

export function MemberPortalView({
  lang,
  user,
  authReady,
  onProfileSaved,
}: {
  lang: Language;
  user: User | null;
  authReady: boolean;
  onProfileSaved: (profile: UserProfile) => void;
}) {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [profileType, setProfileType] = useState<ProfileType>('investor');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Maroc');
  const [city, setCity] = useState('Biougra');
  const [entityType, setEntityType] = useState<'physique' | 'morale'>('physique');
  const [companyName, setCompanyName] = useState('');
  const [idDocumentNumber, setIdDocumentNumber] = useState('');
  const [budgetRange, setBudgetRange] = useState('200 000 – 1 000 000 MAD');
  const [seeking, setSeeking] = useState('');
  const [profession, setProfession] = useState('');
  const [serviceOffered, setServiceOffered] = useState('');
  const [specialty, setSpecialty] = useState('Irrigation goutte-à-goutte & fertigation');
  const [workerCount, setWorkerCount] = useState('10 – 30 ouvriers');
  const [vehicleType, setVehicleType] = useState('Camion frigorifique');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [driverLicenseNumber, setDriverLicenseNumber] = useState('');
  const [carteGriseRef, setCarteGriseRef] = useState('');
  const [licenseRef, setLicenseRef] = useState('');
  const [availabilityHours, setAvailabilityHours] = useState('Lun – Sam · 06h00 – 19h00');
  const [serviceZones, setServiceZones] = useState('Biougra, Chtouka-Aït Baha, Agadir');
  const [customRoleTitle, setCustomRoleTitle] = useState('Expert / Fournisseur');
  const [customRows, setCustomRows] = useState<{ key: string; val: string }[]>([
    { key: 'Domaine', val: '' },
  ]);

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [myMeetings, setMyMeetings] = useState<MeetingRecord[]>([]);

  useEffect(() => {
    if (!authReady || !user) return;
    setFullName((prev) => prev || user.displayName || '');

    const loadMemberData = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const d = snap.data() as UserProfile;
          setProfileType(d.profileType || 'investor');
          setFullName(d.fullName || user.displayName || '');
          setPhone(d.phone || '');
          setCountry(d.country || 'Maroc');
          setCity(d.city || 'Biougra');
          setEntityType(d.entityType || 'physique');
          setCompanyName(d.companyName || '');
          setIdDocumentNumber(d.idDocumentNumber || '');
          setBudgetRange(d.budgetRange || '200 000 – 1 000 000 MAD');
          setSeeking(d.seeking || '');
          setProfession(d.profession || '');
          setServiceOffered(d.serviceOffered || '');
          setSpecialty(d.specialty || '');
          setWorkerCount(d.workerCount || '');
          setVehicleType(d.vehicleType || 'Camion frigorifique');
          setVehiclePlate(d.vehiclePlate || '');
          setDriverLicenseNumber(d.driverLicenseNumber || '');
          setCarteGriseRef(d.carteGriseRef || '');
          setLicenseRef(d.licenseRef || '');
          setAvailabilityHours(d.availabilityHours || '');
          setServiceZones(d.serviceZones || '');
          if (d.role && d.profileType === 'custom') setCustomRoleTitle(d.role);
          if (d.customFields) {
            const entries = Object.entries(d.customFields).map(([key, val]) => ({ key, val }));
            if (entries.length > 0) setCustomRows(entries);
          }
          onProfileSaved(d);
        }

        const ordQ = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          limit(20)
        );
        const ordSnap = await getDocs(ordQ);
        setMyOrders(ordSnap.docs.map((x) => ({ ...(x.data() as OrderRecord), id: x.id })));

        const mtgQ = query(
          collection(db, 'meetings'),
          where('userId', '==', user.uid),
          limit(20)
        );
        const mtgSnap = await getDocs(mtgQ);
        setMyMeetings(mtgSnap.docs.map((x) => ({ ...(x.data() as MeetingRecord), id: x.id })));
      } catch (err) {
        console.error('Member load error:', err);
      }
    };

    void loadMemberData();
  }, [authReady, user?.uid]);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMessage(null);
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        await registerWithEmail(email.trim(), password);
        setAuthMessage(
          lang === 'fr'
            ? 'Compte créé ! Un email de vérification vient d’être envoyé. Cliquez sur le lien reçu puis actualisez.'
            : 'Account created! A verification email has been sent. Click the link then refresh.'
        );
      } else if (authMode === 'login') {
        await loginWithEmail(email.trim(), password);
      } else {
        await requestPasswordReset(email.trim());
        setAuthMessage(
          lang === 'fr'
            ? 'Email de réinitialisation du mot de passe envoyé.'
            : 'Password reset email sent.'
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setAuthError(
          lang === 'fr'
            ? 'Activez le fournisseur Email/Mot de passe dans la console Firebase Authentication, ou utilisez "Continuer avec Google" ci-dessous.'
            : 'Enable Email/Password sign-in in Firebase Console Authentication, or use "Continue with Google" below.'
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleFileRef = (file: File | undefined, setter: (val: string) => void) => {
    if (!file) return;
    const label = `${file.name} (${Math.round(file.size / 1024)} Ko · ${new Date().toISOString().slice(0, 10)})`;
    setter(label);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) return;
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      const docRef = doc(db, 'users', user.uid);
      const existingSnap = await getDoc(docRef);
      const customFieldsMap: Record<string, string> = {};
      customRows.forEach((r) => {
        if (r.key.trim() && r.val.trim()) {
          customFieldsMap[r.key.trim().slice(0, 40)] = r.val.trim().slice(0, 200);
        }
      });

      const roleLabel = profileType === 'custom' ? customRoleTitle.trim() || 'custom' : profileType;

      const basePayload = {
        uid: user.uid,
        email: (user.email || email || '').trim(),
        fullName: fullName.trim(),
        phone: phone.trim(),
        profileType,
        role: roleLabel.slice(0, 40),
        entityType,
        companyName: companyName.trim(),
        idDocumentNumber: idDocumentNumber.trim(),
        budgetRange,
        seeking: seeking.trim(),
        profession: profession.trim(),
        serviceOffered: serviceOffered.trim(),
        specialty: specialty.trim(),
        workerCount: workerCount.trim(),
        vehicleType: vehicleType.trim(),
        vehiclePlate: vehiclePlate.trim(),
        driverLicenseNumber: driverLicenseNumber.trim(),
        carteGriseRef: carteGriseRef.trim(),
        licenseRef: licenseRef.trim(),
        availabilityHours: availabilityHours.trim(),
        serviceZones: serviceZones.trim(),
        country: country.trim(),
        city: city.trim(),
        customFields: customFieldsMap,
        updatedAt: serverTimestamp(),
      };

      if (!existingSnap.exists()) {
        await setDoc(docRef, {
          ...basePayload,
          isAdmin: false,
          verified: false,
          createdAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`));
      } else {
        await setDoc(docRef, basePayload, { merge: true }).catch((err) =>
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`)
        );
      }

      onProfileSaved({
        ...basePayload,
        isAdmin: existingSnap.exists()
          ? Boolean(existingSnap.data().isAdmin)
          : user.email === ADMIN_EMAIL,
        verified: existingSnap.exists() ? Boolean(existingSnap.data().verified) : false,
      });

      await dispatchTransactionalEmail(
        'profile_submission',
        user.email || ADMIN_EMAIL,
        `Dossier Profil ${profileType.toUpperCase()} — ${fullName.trim()}`,
        `Profil enregistré sur AGRINEX (${profileType}) · Tél: ${phone.trim()} · Zone: ${city}, ${country}.`,
        { profileType, fullName, city, country }
      );

      setProfileSavedMsg(
        lang === 'fr'
          ? 'Profil enregistré et dossier transmis par email à l’équipe AGRINEX.'
          : 'Profile saved and dossier dispatched by email to AGRINEX.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-16 text-center text-sm text-[#0D2537]/70">
        {lang === 'fr' ? 'Chargement de votre espace...' : 'Loading member space...'}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[520px] mx-auto px-4 py-12">
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-7 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#688B44]">AGRINEX · Espace Membre</p>
            <h1 className="text-2xl font-bold text-[#0D2537]">
              {authMode === 'register'
                ? lang === 'fr'
                  ? 'Créer votre compte sécurisé'
                  : 'Create your secure account'
                : authMode === 'login'
                  ? lang === 'fr'
                    ? 'Connexion à votre espace'
                    : 'Sign in to your account'
                  : lang === 'fr'
                    ? 'Réinitialiser le mot de passe'
                    : 'Reset your password'}
            </h1>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={authBusy}
            className="w-full py-2.5 px-4 rounded-lg border border-[#C49A6C]/50 bg-[#F8F7F2] hover:bg-white text-sm font-semibold text-[#0D2537] flex items-center justify-center gap-2.5 transition-colors"
          >
            <span className="w-4 h-4 rounded-full bg-[#0D2537] text-[#F2C94C] text-[10px] font-bold flex items-center justify-center">
              G
            </span>
            <span>
              {lang === 'fr'
                ? 'Continuer avec Google (Vérifié instantanément)'
                : 'Continue with Google'}
            </span>
          </button>

          <div className="flex items-center gap-3 text-xs text-[#0D2537]/45">
            <div className="h-px flex-1 bg-[#C49A6C]/25" />
            <span>{lang === 'fr' ? 'ou par Email' : 'or via Email'}</span>
            <div className="h-px flex-1 bg-[#C49A6C]/25" />
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {authError}
            </div>
          )}
          {authMessage && (
            <div className="p-3 rounded-lg bg-[#688B44]/15 border border-[#688B44]/40 text-xs text-[#0D2537]">
              {authMessage}
            </div>
          )}

          <form onSubmit={handleAuthAction} className="space-y-3.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            {authMode !== 'reset' && (
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'fr' ? 'Mot de passe (min 6 car.)' : 'Password (min 6 chars)'}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold hover:bg-[#0D2537]/90"
            >
              {authMode === 'register'
                ? lang === 'fr'
                  ? 'Créer mon compte'
                  : 'Create account'
                : authMode === 'login'
                  ? lang === 'fr'
                    ? 'Se connecter'
                    : 'Sign In'
                  : lang === 'fr'
                    ? 'Envoyer lien de réinitialisation'
                    : 'Send reset link'}
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0D2537]/75 pt-2 border-t border-[#C49A6C]/20">
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              className="font-semibold hover:text-[#688B44]"
            >
              {authMode === 'login'
                ? lang === 'fr'
                  ? 'Pas encore de compte ? Sign Up'
                  : 'Need an account? Sign Up'
                : lang === 'fr'
                  ? 'Déjà inscrit ? Se connecter'
                  : 'Already have an account? Sign In'}
            </button>
            <button onClick={() => setAuthMode('reset')} className="hover:text-[#0D2537] underline">
              {lang === 'fr' ? 'Mot de passe oublié ?' : 'Forgot password?'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#688B44]">
            <UserCheck className="w-4 h-4" />
            <span>
              {user.emailVerified
                ? lang === 'fr'
                  ? 'Compte vérifié'
                  : 'Verified account'
                : lang === 'fr'
                  ? 'Vérification email en attente'
                  : 'Email verification pending'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#0D2537]">
            {fullName || user.displayName || user.email}
          </h1>
          <p className="text-xs text-[#0D2537]/65">{user.email}</p>
        </div>

        <button
          onClick={() => void logoutUser()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C49A6C]/45 text-xs font-semibold text-[#0D2537] hover:bg-[#F8F7F2] self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>{lang === 'fr' ? 'Déconnexion' : 'Sign out'}</span>
        </button>
      </div>

      {!user.emailVerified && (
        <div className="bg-[#F2C94C]/25 border border-[#C49A6C]/50 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 text-sm text-[#0D2537]">
            <p className="font-semibold">
              {lang === 'fr'
                ? 'Confirmez votre adresse email pour activer la sauvegarde de votre dossier.'
                : 'Confirm your email address to enable profile & order saving.'}
            </p>
            <p className="text-xs text-[#0D2537]/75">
              {lang === 'fr'
                ? 'Consultez votre boîte de réception puis cliquez sur "Actualiser".'
                : 'Check your inbox and click "Refresh status".'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => void resendVerification(user)}
              className="px-3.5 py-2 rounded-lg bg-white border border-[#C49A6C]/45 text-xs font-semibold"
            >
              {lang === 'fr' ? 'Renvoyer email' : 'Resend email'}
            </button>
            <button
              onClick={() => void user.reload().then(() => window.location.reload())}
              className="px-3.5 py-2 rounded-lg bg-[#0D2537] text-white text-xs font-semibold"
            >
              {lang === 'fr' ? 'J’ai vérifié (Actualiser)' : 'Verified (Refresh)'}
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C49A6C]/25 pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#0D2537]">
              {lang === 'fr'
                ? 'Mon Dossier & Profil Personnalisé (Modifiable à tout moment)'
                : 'My Personalized Stakeholder Dossier (Editable anytime)'}
            </h2>
            <p className="text-xs text-[#0D2537]/65 mt-1">
              {lang === 'fr'
                ? 'Les champs s’adaptent automatiquement selon votre rôle dans l’écosystème agricole.'
                : 'Questions dynamically adapt to your exact role in the agricultural ecosystem.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#688B44]">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'fr' ? 'Données protégées' : 'Protected PII'}</span>
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0D2537] mb-2">
            {lang === 'fr'
              ? '1. Choisissez votre type de profil'
              : '1. Select your stakeholder profile'}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {PROFILE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProfileType(opt.id)}
                className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  profileType === opt.id
                    ? 'bg-[#0D2537] text-[#F8F7F2] border-[#0D2537]'
                    : 'bg-[#F8F7F2] text-[#0D2537] border-[#C49A6C]/35 hover:border-[#0D2537]'
                }`}
              >
                {lang === 'fr' ? opt.fr : opt.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
              {lang === 'fr' ? 'Nom complet / Raison sociale *' : 'Full Name / Entity *'}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
              {lang === 'fr' ? 'Téléphone / WhatsApp *' : 'Phone / WhatsApp *'}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+212 6..."
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
              {lang === 'fr' ? 'Pays de résidence' : 'Country'}
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
              {lang === 'fr' ? 'Ville / Zone ciblée' : 'City / Target Zone'}
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
        </div>

        {profileType === 'investor' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 space-y-4">
            <h3 className="text-sm font-bold text-[#0D2537]">
              {lang === 'fr'
                ? 'Questionnaire Spécifique Investisseur'
                : 'Investor Compliance Questionnaire'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'Personnalité juridique' : 'Legal Entity Type'}
                </label>
                <select
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value as 'physique' | 'morale')}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                >
                  <option value="physique">Personne Physique</option>
                  <option value="morale">Personne Morale (Société)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr'
                    ? 'N° Pièce d’identité (CIN ou Passeport) *'
                    : 'ID Card (CIN) or Passport Number *'}
                </label>
                <input
                  type="text"
                  required
                  value={idDocumentNumber}
                  onChange={(e) => setIdDocumentNumber(e.target.value)}
                  placeholder="Ex: J123456 / 22FR9012"
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr'
                    ? 'Nom de la société (si applicable)'
                    : 'Company Name (if applicable)'}
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'Profession' : 'Profession'}
                </label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'Fourchette de budget à investir' : 'Target Investment Budget'}
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                >
                  <option>100 000 – 200 000 MAD</option>
                  <option>200 000 – 1 000 000 MAD</option>
                  <option>1 000 000 – 5 000 000 MAD</option>
                  <option>&gt; 5 000 000 MAD</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr'
                  ? 'Que recherchez-vous exactement sur AGRINEX ? *'
                  : 'What exactly are you looking for on AGRINEX? *'}
              </label>
              <textarea
                rows={3}
                required
                value={seeking}
                onChange={(e) => setSeeking(e.target.value)}
                placeholder={
                  lang === 'fr'
                    ? 'Ex: Co-investissement serres tomates 5 ha à Biougra avec gestion complète et export UE...'
                    : 'E.g., Co-investing in 5 ha tomato greenhouses in Biougra with full audit & EU export...'
                }
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
          </div>
        )}

        {profileType === 'commercial' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Profession / Fonction *' : 'Role / Profession *'}
              </label>
              <input
                type="text"
                required
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="Ex: Responsable Commercial Agricole"
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Nom de l’entreprise mère *' : 'Parent Company Name *'}
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr'
                  ? 'Type de service ou projet agricole proposé à la vente *'
                  : 'Type of agricultural service or project offered *'}
              </label>
              <textarea
                rows={3}
                required
                value={serviceOffered}
                onChange={(e) => setServiceOffered(e.target.value)}
                placeholder="Ex: Vente d'engrais solubles certifiés, projet serre clé-en-main à Chtouka..."
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
          </div>
        )}

        {profileType === 'technician' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Spécialité technique *' : 'Technical Specialty *'}
              </label>
              <input
                type="text"
                required
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Irrigation, Serres, Agronomie..."
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Diplôme / Années d’expérience' : 'Qualification / Experience'}
              </label>
              <input
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="Ex: Ingénieur IAV · 8 ans"
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Zones d’intervention' : 'Service Zones'}
              </label>
              <input
                type="text"
                value={serviceZones}
                onChange={(e) => setServiceZones(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
          </div>
        )}

        {profileType === 'labor_agency' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Nom de la société d’intermédiation *' : 'Agency Name *'}
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Capacité d’ouvriers mobilisables' : 'Available Workforce Size'}
              </label>
              <input
                type="text"
                value={workerCount}
                onChange={(e) => setWorkerCount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Spécialités (récolte, taille, serres)' : 'Workforce Specialties'}
              </label>
              <input
                type="text"
                value={serviceOffered}
                onChange={(e) => setServiceOffered(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
          </div>
        )}

        {profileType === 'transporter' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 space-y-4">
            <h3 className="text-sm font-bold text-[#0D2537]">
              {lang === 'fr'
                ? 'Vérification Flotte & Documents Transporteur'
                : 'Carrier Fleet & Compliance Documents'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'Type de véhicule *' : 'Vehicle Type *'}
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                >
                  <option>Camion Transit</option>
                  <option>Camion Frigorifique</option>
                  <option>Semi-Remorque Export</option>
                  <option>Camion Plateau / Benne</option>
                  <option>Autre utilitaire agricole</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr'
                    ? 'N° Immatriculation / Carte Grise *'
                    : 'Plate / Registration No. *'}
                </label>
                <input
                  type="text"
                  required
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  placeholder="Ex: 12345-A-33"
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'N° Permis de Conduire *' : 'Driver License No. *'}
                </label>
                <input
                  type="text"
                  required
                  value={driverLicenseNumber}
                  onChange={(e) => setDriverLicenseNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'Photo / Justificatif Carte Grise' : 'Vehicle Registration Photo'}
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileRef(e.target.files?.[0], setCarteGriseRef)}
                  className="w-full text-xs text-[#0D2537]"
                />
                {carteGriseRef && (
                  <p className="text-[11px] text-[#688B44] mt-1 truncate">{carteGriseRef}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'Photo / Justificatif Permis de Conduire' : 'Driver License Photo'}
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileRef(e.target.files?.[0], setLicenseRef)}
                  className="w-full text-xs text-[#0D2537]"
                />
                {licenseRef && (
                  <p className="text-[11px] text-[#688B44] mt-1 truncate">{licenseRef}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {lang === 'fr' ? 'Horaires de disponibilité *' : 'Availability Hours *'}
                </label>
                <input
                  type="text"
                  required
                  value={availabilityHours}
                  onChange={(e) => setAvailabilityHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr' ? 'Prestations & trajets assurés' : 'Services & Routes Covered'}
              </label>
              <input
                type="text"
                value={serviceOffered}
                onChange={(e) => setServiceOffered(e.target.value)}
                placeholder="Ex: Transport maraîcher Biougra -> Agadir / Casablanca / Tanger Med"
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
          </div>
        )}

        {profileType === 'custom' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-bold text-[#0D2537]">
                {lang === 'fr'
                  ? 'Profil Libre Personnalisable (Champs sur mesure)'
                  : 'Custom Stakeholder Profile Builder'}
              </h3>
              <button
                type="button"
                onClick={() => setCustomRows((r) => [...r, { key: '', val: '' }])}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0D2537] text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Ajouter un champ' : 'Add field'}</span>
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {lang === 'fr'
                  ? 'Intitulé exact de votre profil / rôle'
                  : 'Your Custom Role Title'}
              </label>
              <input
                type="text"
                value={customRoleTitle}
                onChange={(e) => setCustomRoleTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div className="space-y-2">
              {customRows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) => {
                      const next = [...customRows];
                      next[idx].key = e.target.value;
                      setCustomRows(next);
                    }}
                    placeholder={lang === 'fr' ? 'Nom du champ (ex: Certification)' : 'Field name'}
                    className="col-span-5 px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={row.val}
                    onChange={(e) => {
                      const next = [...customRows];
                      next[idx].val = e.target.value;
                      setCustomRows(next);
                    }}
                    placeholder={lang === 'fr' ? 'Votre réponse' : 'Value'}
                    className="col-span-6 px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomRows((r) => r.filter((_, i) => i !== idx))}
                    className="col-span-1 p-2 text-red-700 hover:bg-red-50 rounded"
                    aria-label="Supprimer champ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {profileSavedMsg && (
          <div className="p-3.5 rounded-lg bg-[#688B44]/15 border border-[#688B44]/40 text-xs font-medium text-[#0D2537] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#688B44]" />
            <span>{profileSavedMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={savingProfile || !user.emailVerified}
          className="px-6 py-3 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold hover:bg-[#0D2537]/90 disabled:opacity-50"
        >
          {savingProfile
            ? lang === 'fr'
              ? 'Sauvegarde en cours...'
              : 'Saving...'
            : lang === 'fr'
              ? 'Enregistrer & Soumettre mon dossier'
              : 'Save & Submit my dossier'}
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#0D2537]">
            {lang === 'fr' ? 'Mes Commandes (Cash on Delivery)' : 'My Orders (Cash on Delivery)'}
          </h3>
          {myOrders.length === 0 ? (
            <p className="text-xs text-[#0D2537]/65">
              {lang === 'fr' ? 'Aucune commande passée pour le moment.' : 'No orders placed yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {myOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3.5 rounded-lg bg-[#F8F7F2] border border-[#C49A6C]/25 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0D2537] tabular-nums">
                      {ord.orderNumber} · {ord.totalMad.toLocaleString('fr-FR')} MAD
                    </p>
                    <p className="text-xs text-[#0D2537]/70">
                      Statut: {ord.status} · {ord.city}
                    </p>
                  </div>
                  <button
                    onClick={() => generateOrderInvoicePdf(ord)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0D2537] text-white text-xs font-medium"
                  >
                    <Download className="w-3.5 h-3.5 text-[#F2C94C]" />
                    <span>PDF</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#0D2537]">
            {lang === 'fr' ? 'Mes Réunions Tripartites' : 'My Tripartite Meetings'}
          </h3>
          {myMeetings.length === 0 ? (
            <p className="text-xs text-[#0D2537]/65">
              {lang === 'fr' ? 'Aucune réunion programmée.' : 'No meetings scheduled yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {myMeetings.map((mtg) => (
                <div
                  key={mtg.id}
                  className="p-3.5 rounded-lg bg-[#F8F7F2] border border-[#C49A6C]/25 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#0D2537]">{mtg.transactionType}</p>
                    <span className="text-xs text-[#688B44] font-medium">{mtg.status}</span>
                  </div>
                  <p className="text-xs text-[#0D2537]/75 tabular-nums">
                    {mtg.meetingDate} · {mtg.meetingTime} · {mtg.targetParty}
                  </p>
                  <div className="flex gap-2">
                    <a
                      href={buildGoogleCalendarUrl(mtg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D2537] underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Google Calendar</span>
                    </a>
                    <button
                      onClick={() => downloadIcsFile(mtg)}
                      className="text-xs font-semibold text-[#688B44] underline"
                    >
                      .ics
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
