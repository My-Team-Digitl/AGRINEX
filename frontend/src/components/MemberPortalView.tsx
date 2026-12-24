import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  LogOut,
  MailCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type {
  Language,
  LeadRecord,
  MeetingRecord,
  OrderRecord,
  ProfileType,
  UserProfile,
} from '../types';
import {
  ADMIN_EMAIL,
  api,
  type AuthUser,
  type EmailVerificationDelivery,
} from '../api';
import {
  buildGoogleCalendarUrl,
  dispatchTransactionalEmail,
  downloadIcsFile,
  generateOrderInvoicePdf,
} from '../utils/exports';
import { meetingStatusLabel, orderStatusLabel, pick } from '../utils/i18n';

const PROFILE_OPTIONS: { id: ProfileType; fr: string; en: string; ar: string }[] = [
  { id: 'investor', fr: 'Investisseur (Particulier / Société)', en: 'Investor (Individual / Corp)', ar: 'مستثمر (فرد / شركة)' },
  { id: 'commercial', fr: 'Commercial / Porteur de Projet Agricole', en: 'Agri Sales / Project Owner', ar: 'تاجر / حامل مشروع فلاحي' },
  { id: 'technician', fr: 'Technicien (Irrigation, Agronomie, Serres)', en: 'Specialist Technician', ar: 'تقني (السقي، الهندسة الفلاحية، الدفيئات)' },
  { id: 'labor_agency', fr: 'Société d’Intermédiation (Ouvriers)', en: 'Labor Agency (Workers)', ar: 'شركة وساطة (عمال)' },
  { id: 'transporter', fr: 'Transporteur Logistique (Carte grise & Permis)', en: 'Logistics Transporter', ar: 'ناقل لوجستي (البطاقة الرمادية ورخصة السياقة)' },
  { id: 'custom', fr: 'Autre Profil Personnalisé', en: 'Custom Stakeholder Profile', ar: 'ملف شخصي مخصص آخر' },
];

export function MemberPortalView({
  lang,
  user,
  authReady,
  onProfileSaved,
}: {
  lang: Language;
  user: AuthUser | null;
  authReady: boolean;
  onProfileSaved: (profile: UserProfile) => void;
}) {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [verificationNotice, setVerificationNotice] =
    useState<EmailVerificationDelivery | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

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
  const [myLeads, setMyLeads] = useState<LeadRecord[]>([]);

  useEffect(() => {
    if (!authReady || !user) return;
    setFullName((prev) => prev || user.displayName || '');

    const loadMemberData = async () => {
      try {
        const d = await api.profile.get();
        setProfileType((d.profileType as ProfileType) || 'investor');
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

        const [orders, meetings, leads] = await Promise.all([
          api.orders.mine(),
          api.meetings.mine(),
          api.leads.mine(),
        ]);
        setMyOrders(orders);
        setMyMeetings(meetings);
        setMyLeads(leads);
      } catch (err) {
        console.error('Member load error:', err);
      }
    };

    void loadMemberData();
  }, [authReady, user?.uid]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMessage(null);
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const result = await api.auth.register(email.trim(), password, undefined, lang);
        setVerificationNotice(result.emailVerification);
        setVerificationError(null);
        setResendCooldown(0);
        setAuthMessage(
          pick(
            lang,
            'Compte créé ! Vérifiez votre boîte mail pour activer votre compte.',
            'Account created! Check your inbox to activate your account.',
            'تم إنشاء الحساب! تحقق من بريدك الإلكتروني لتفعيل حسابك.'
          )
        );
      } else if (authMode === 'login') {
        await api.auth.login(email.trim(), password);
        setVerificationNotice(null);
        setVerificationError(null);
        setResendCooldown(0);
      } else {
        await api.auth.requestPasswordReset(email.trim());
        setAuthMessage(
          pick(lang, 'Demande de réinitialisation enregistrée. Contactez l’administrateur si besoin.', 'Password reset request recorded. Contact the administrator if needed.', 'تم تسجيل طلب إعادة التعيين. اتصل بالمشرف عند الحاجة.')
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user || user.emailVerified) return;
    setResendBusy(true);
    setVerificationError(null);
    try {
      const delivery = await api.auth.resendVerification(lang);
      setVerificationNotice(delivery);
      setResendCooldown(60);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setVerificationError(msg);
      const match = msg.match(/(\d+)\s*s/);
      if (match) setResendCooldown(Number(match[1]) || 30);
    } finally {
      setResendBusy(false);
    }
  };

  const handleFileRef = (file: File | undefined, setter: (val: string) => void) => {
    if (!file) return;
    const label = `${file.name} (${Math.round(file.size / 1024)} ${pick(lang, 'Ko', 'KB', 'ك.ب')} · ${new Date().toISOString().slice(0, 10)})`;
    setter(label);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) return;
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      const customFieldsMap: Record<string, string> = {};
      customRows.forEach((r) => {
        if (r.key.trim() && r.val.trim()) {
          customFieldsMap[r.key.trim().slice(0, 40)] = r.val.trim().slice(0, 200);
        }
      });

      const roleLabel = profileType === 'custom' ? customRoleTitle.trim() || 'custom' : profileType;

      const basePayload = {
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
      };

      const savedProfile = await api.profile.save(basePayload);
      onProfileSaved(savedProfile);

      await dispatchTransactionalEmail(
        'profile_submission',
        user.email || ADMIN_EMAIL,
        pick(
          lang,
          `Dossier Profil ${profileType.toUpperCase()} — ${fullName.trim()}`,
          `Profile Dossier ${profileType.toUpperCase()} — ${fullName.trim()}`,
          `ملف الحساب ${profileType.toUpperCase()} — ${fullName.trim()}`
        ),
        pick(
          lang,
          `Profil enregistré sur AGRINEX (${profileType}) · Tél: ${phone.trim()} · Zone: ${city}, ${country}.`,
          `Profile saved on AGRINEX (${profileType}) · Phone: ${phone.trim()} · Area: ${city}, ${country}.`,
          `تم حفظ الملف على AGRINEX (${profileType}) · الهاتف: ${phone.trim()} · المنطقة: ${city}، ${country}.`
        ),
        { profileType, fullName, city, country }
      );

      setProfileSavedMsg(
        pick(lang, 'Profil enregistré et dossier transmis par email à l’équipe AGRINEX.', 'Profile saved and dossier dispatched by email to AGRINEX.', 'تم حفظ الملف وإرساله بالبريد الإلكتروني إلى فريق AGRINEX.')
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-16 text-center text-sm text-[#0D2537]/70">
        {pick(lang, 'Chargement de votre espace...', 'Loading member space...', 'جارٍ تحميل فضائك...')}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[520px] mx-auto px-4 py-12">
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-7 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#688B44]">
              {pick(lang, 'AGRINEX · Espace Membre', 'AGRINEX · Member Space', 'AGRINEX · فضاء الأعضاء')}
            </p>
            <h1 className="text-2xl font-bold text-[#0D2537]">
              {authMode === 'register'
                ? pick(lang, 'Créer votre compte sécurisé', 'Create your secure account', 'أنشئ حسابك الآمن')
                : authMode === 'login'
                  ? pick(lang, 'Connexion à votre espace', 'Sign in to your account', 'تسجيل الدخول إلى فضائك')
                  : pick(lang, 'Réinitialiser le mot de passe', 'Reset your password', 'إعادة تعيين كلمة المرور')}
            </h1>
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
              placeholder={pick(lang, 'Email', 'Email', 'البريد الإلكتروني')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            {authMode !== 'reset' && (
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={pick(lang, 'Mot de passe (min 6 car.)', 'Password (min 6 chars)', 'كلمة المرور (6 أحرف على الأقل)')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold hover:bg-[#0D2537]/90"
            >
              {authMode === 'register'
                ? pick(lang, 'Créer mon compte', 'Create account', 'إنشاء حسابي')
                : authMode === 'login'
                  ? pick(lang, 'Se connecter', 'Sign In', 'تسجيل الدخول')
                  : pick(lang, 'Envoyer lien de réinitialisation', 'Send reset link', 'إرسال رابط إعادة التعيين')}
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0D2537]/75 pt-2 border-t border-[#C49A6C]/20">
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              className="font-semibold hover:text-[#688B44]"
            >
              {authMode === 'login'
                ? pick(lang, 'Pas encore de compte ? Sign Up', 'Need an account? Sign Up', 'ليس لديك حساب؟ سجّل الآن')
                : pick(lang, 'Déjà inscrit ? Se connecter', 'Already have an account? Sign In', 'مسجل مسبقاً؟ سجّل الدخول')}
            </button>
            <button onClick={() => setAuthMode('reset')} className="hover:text-[#0D2537] underline">
              {pick(lang, 'Mot de passe oublié ?', 'Forgot password?', 'نسيت كلمة المرور؟')}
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
                ? pick(lang, 'Compte vérifié', 'Verified account', 'حساب موثق')
                : pick(lang, 'Vérification email en attente', 'Email verification pending', 'في انتظار التحقق من البريد الإلكتروني')}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#0D2537]">
            {fullName || user.displayName || user.email}
          </h1>
          <p className="text-xs text-[#0D2537]/65">{user.email}</p>
        </div>

        <button
          onClick={() => void api.auth.logout()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#C49A6C]/45 text-xs font-semibold text-[#0D2537] hover:bg-[#F8F7F2] self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>{pick(lang, 'Déconnexion', 'Sign out', 'تسجيل الخروج')}</span>
        </button>
      </div>

      {!user.emailVerified && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-amber-900">
                {pick(lang, 'Vérifiez votre adresse email', 'Verify your email address', 'تحقق من بريدك الإلكتروني')}
              </p>
              <p className="text-xs text-amber-900/80 leading-relaxed">
                {pick(
                  lang,
                  `Un lien de vérification a été envoyé à ${user.email}. Ouvrez-le pour activer toutes les fonctionnalités de votre espace membre.`,
                  `A verification link was sent to ${user.email}. Open it to unlock all member space features.`,
                  `تم إرسال رابط تحقق إلى ${user.email}. افتحه لتفعيل جميع ميزات مساحة العضو.`
                )}
              </p>
              {verificationNotice && !verificationNotice.sent && !verificationNotice.devUrl && (
                <p className="text-xs text-amber-900/80">
                  {pick(
                    lang,
                    'L’envoi d’emails n’est pas encore configuré sur le serveur. Contactez l’administrateur ou réessayez plus tard.',
                    'Email delivery is not configured on the server yet. Contact the administrator or try again later.',
                    'لم يتم إعداد إرسال البريد الإلكتروني على الخادم بعد. اتصل بالمشرف أو أعد المحاولة لاحقاً.'
                  )}
                </p>
              )}
              {verificationNotice?.devUrl && (
                <p className="text-xs text-amber-900/90">
                  {pick(lang, 'Mode développement : ', 'Development mode: ', 'وضع التطوير: ')}
                  <a href={verificationNotice.devUrl} className="underline font-semibold break-all">
                    {pick(lang, 'ouvrir le lien de vérification', 'open verification link', 'افتح رابط التحقق')}
                  </a>
                </p>
              )}
              {verificationError && <p className="text-xs text-red-700">{verificationError}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleResendVerification()}
            disabled={resendBusy || resendCooldown > 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold hover:bg-[#0D2537]/90 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${resendBusy ? 'animate-spin' : ''}`} />
            <span>
              {resendCooldown > 0
                ? pick(
                    lang,
                    `Renvoyer dans ${resendCooldown} s`,
                    `Resend in ${resendCooldown}s`,
                    `إعادة الإرسال خلال ${resendCooldown} ث`
                  )
                : resendBusy
                  ? pick(lang, 'Envoi...', 'Sending...', 'جارٍ الإرسال...')
                  : pick(
                      lang,
                      'Renvoyer l’email de vérification',
                      'Resend verification email',
                      'إعادة إرسال بريد التحقق'
                    )}
            </span>
          </button>
        </div>
      )}

      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C49A6C]/25 pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#0D2537]">
              {pick(lang, 'Mon Dossier & Profil Personnalisé (Modifiable à tout moment)', 'My Personalized Stakeholder Dossier (Editable anytime)', 'ملفي وملفي الشخصي المخصص (قابل للتعديل في أي وقت)')}
            </h2>
            <p className="text-xs text-[#0D2537]/65 mt-1">
              {pick(lang, 'Les champs s’adaptent automatiquement selon votre rôle dans l’écosystème agricole.', 'Questions dynamically adapt to your exact role in the agricultural ecosystem.', 'تتكيف الحقول تلقائياً حسب دورك في المنظومة الفلاحية.')}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#688B44]">
            <ShieldCheck className="w-4 h-4" />
            <span>{pick(lang, 'Données protégées', 'Protected PII', 'بيانات محمية')}</span>
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0D2537] mb-2">
            {pick(lang, '1. Choisissez votre type de profil', '1. Select your stakeholder profile', '1. اختر نوع ملفك')}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {PROFILE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProfileType(opt.id)}
                className={`text-start px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  profileType === opt.id
                    ? 'bg-[#0D2537] text-[#F8F7F2] border-[#0D2537]'
                    : 'bg-[#F8F7F2] text-[#0D2537] border-[#C49A6C]/35 hover:border-[#0D2537]'
                }`}
              >
                {pick(lang, opt.fr, opt.en, opt.ar)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
              {pick(lang, 'Nom complet / Raison sociale *', 'Full Name / Entity *', 'الاسم الكامل / الاسم التجاري *')}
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
              {pick(lang, 'Téléphone / WhatsApp *', 'Phone / WhatsApp *', 'الهاتف / واتساب *')}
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
              {pick(lang, 'Pays de résidence', 'Country', 'بلد الإقامة')}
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
              {pick(lang, 'Ville / Zone ciblée', 'City / Target Zone', 'المدينة / المنطقة المستهدفة')}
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
              {pick(lang, 'Questionnaire Spécifique Investisseur', 'Investor Compliance Questionnaire', 'استبيان خاص بالمستثمر')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {pick(lang, 'Personnalité juridique', 'Legal Entity Type', 'الصفة القانونية')}
                </label>
                <select
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value as 'physique' | 'morale')}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                >
                  <option value="physique">{pick(lang, 'Personne Physique', 'Individual', 'شخص طبيعي')}</option>
                  <option value="morale">{pick(lang, 'Personne Morale (Société)', 'Legal Entity (Company)', 'شخص معنوي (شركة)')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {pick(lang, 'N° Pièce d’identité (CIN ou Passeport) *', 'ID Card (CIN) or Passport Number *', 'رقم وثيقة الهوية (البطاقة الوطنية أو جواز السفر) *')}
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
                  {pick(lang, 'Nom de la société (si applicable)', 'Company Name (if applicable)', 'اسم الشركة (إن وُجد)')}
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
                  {pick(lang, 'Profession', 'Profession', 'المهنة')}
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
                  {pick(lang, 'Fourchette de budget à investir', 'Target Investment Budget', 'نطاق الميزانية المخصصة للاستثمار')}
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                >
                  <option value="100 000 – 200 000 MAD">
                    {pick(lang, '100 000 – 200 000 MAD', '100,000 – 200,000 MAD', '100 000 – 200 000 درهم')}
                  </option>
                  <option value="200 000 – 1 000 000 MAD">
                    {pick(lang, '200 000 – 1 000 000 MAD', '200,000 – 1,000,000 MAD', '200 000 – 1 000 000 درهم')}
                  </option>
                  <option value="1 000 000 – 5 000 000 MAD">
                    {pick(lang, '1 000 000 – 5 000 000 MAD', '1,000,000 – 5,000,000 MAD', '1 000 000 – 5 000 000 درهم')}
                  </option>
                  <option value="> 5 000 000 MAD">
                    {pick(lang, '> 5 000 000 MAD', '> 5,000,000 MAD', '> 5 000 000 درهم')}
                  </option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {pick(lang, 'Que recherchez-vous exactement sur AGRINEX ? *', 'What exactly are you looking for on AGRINEX? *', 'ما الذي تبحث عنه تحديداً في AGRINEX؟ *')}
              </label>
              <textarea
                rows={3}
                required
                value={seeking}
                onChange={(e) => setSeeking(e.target.value)}
                placeholder={
                  pick(lang, 'Ex: Co-investissement serres tomates 5 ha à Biougra avec gestion complète et export UE...', 'E.g., Co-investing in 5 ha tomato greenhouses in Biougra with full audit & EU export...', 'مثال: استثمار مشترك في دفيئات طماطم على 5 هكتارات ببيوكرى مع إدارة كاملة والتصدير إلى أوروبا...')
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
                {pick(lang, 'Profession / Fonction *', 'Role / Profession *', 'المهنة / المنصب *')}
              </label>
              <input
                type="text"
                required
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder={pick(lang, 'Ex: Responsable Commercial Agricole', 'E.g. Agricultural Sales Manager', 'مثال: مسؤول تجاري فلاحي')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {pick(lang, 'Nom de l’entreprise mère *', 'Parent Company Name *', 'اسم الشركة الأم *')}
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
                {pick(lang, 'Type de service ou projet agricole proposé à la vente *', 'Type of agricultural service or project offered *', 'نوع الخدمة أو المشروع الفلاحي المعروض للبيع *')}
              </label>
              <textarea
                rows={3}
                required
                value={serviceOffered}
                onChange={(e) => setServiceOffered(e.target.value)}
                placeholder={pick(lang, "Ex: Vente d'engrais solubles certifiés, projet serre clé-en-main à Chtouka...", 'E.g. Certified soluble fertilizers, turnkey greenhouse project in Chtouka...', 'مثال: بيع أسمدة ذوابة معتمدة، مشروع دفيئة جاهز بشتوكة...')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
          </div>
        )}

        {profileType === 'technician' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {pick(lang, 'Spécialité technique *', 'Technical Specialty *', 'التخصص التقني *')}
              </label>
              <input
                type="text"
                required
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder={pick(lang, 'Irrigation, Serres, Agronomie...', 'Irrigation, Greenhouses, Agronomy...', 'السقي، الدفيئات، الهندسة الفلاحية...')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {pick(lang, 'Diplôme / Années d’expérience', 'Qualification / Experience', 'الشهادة / سنوات الخبرة')}
              </label>
              <input
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder={pick(lang, 'Ex: Ingénieur IAV · 8 ans', 'E.g. IAV Engineer · 8 years', 'مثال: مهندس IAV · 8 سنوات')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {pick(lang, 'Zones d’intervention', 'Service Zones', 'مناطق التدخل')}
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
                {pick(lang, 'Nom de la société d’intermédiation *', 'Agency Name *', 'اسم شركة الوساطة *')}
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
                {pick(lang, 'Capacité d’ouvriers mobilisables', 'Available Workforce Size', 'عدد العمال القابلين للتعبئة')}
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
                {pick(lang, 'Spécialités (récolte, taille, serres)', 'Workforce Specialties', 'التخصصات (الحصاد، التقليم، الدفيئات)')}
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
              {pick(lang, 'Vérification Flotte & Documents Transporteur', 'Carrier Fleet & Compliance Documents', 'التحقق من الأسطول ووثائق الناقل')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {pick(lang, 'Type de véhicule *', 'Vehicle Type *', 'نوع المركبة *')}
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
                >
                  <option value="Camion Transit">{pick(lang, 'Camion Transit', 'Box Truck', 'شاحنة نقل')}</option>
                  <option value="Camion Frigorifique">{pick(lang, 'Camion Frigorifique', 'Refrigerated Truck', 'شاحنة مبردة')}</option>
                  <option value="Semi-Remorque Export">{pick(lang, 'Semi-Remorque Export', 'Export Semi-Trailer', 'مقطورة تصدير')}</option>
                  <option value="Camion Plateau / Benne">{pick(lang, 'Camion Plateau / Benne', 'Flatbed / Tipper Truck', 'شاحنة منصة / قلابة')}</option>
                  <option value="Autre utilitaire agricole">{pick(lang, 'Autre utilitaire agricole', 'Other agricultural utility vehicle', 'مركبة فلاحية أخرى')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                  {pick(lang, 'N° Immatriculation / Carte Grise *', 'Plate / Registration No. *', 'رقم التسجيل / البطاقة الرمادية *')}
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
                  {pick(lang, 'N° Permis de Conduire *', 'Driver License No. *', 'رقم رخصة السياقة *')}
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
                  {pick(lang, 'Photo / Justificatif Carte Grise', 'Vehicle Registration Photo', 'صورة / إثبات البطاقة الرمادية')}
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
                  {pick(lang, 'Photo / Justificatif Permis de Conduire', 'Driver License Photo', 'صورة / إثبات رخصة السياقة')}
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
                  {pick(lang, 'Horaires de disponibilité *', 'Availability Hours *', 'ساعات التوفر *')}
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
                {pick(lang, 'Prestations & trajets assurés', 'Services & Routes Covered', 'الخدمات والمسارات المضمونة')}
              </label>
              <input
                type="text"
                value={serviceOffered}
                onChange={(e) => setServiceOffered(e.target.value)}
                placeholder={pick(lang, 'Ex: Transport maraîcher Biougra -> Agadir / Casablanca / Tanger Med', 'E.g. Produce transport Biougra -> Agadir / Casablanca / Tangier Med', 'مثال: نقل خضروات بيوكرى -> أكادير / الدار البيضاء / طنجة المتوسط')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-sm"
              />
            </div>
          </div>
        )}

        {profileType === 'custom' && (
          <div className="p-5 rounded-xl bg-[#F8F7F2] border border-[#C49A6C]/30 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-bold text-[#0D2537]">
                {pick(lang, 'Profil Libre Personnalisable (Champs sur mesure)', 'Custom Stakeholder Profile Builder', 'ملف حر قابل للتخصيص (حقول مخصصة)')}
              </h3>
              <button
                type="button"
                onClick={() => setCustomRows((r) => [...r, { key: '', val: '' }])}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0D2537] text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{pick(lang, 'Ajouter un champ', 'Add field', 'إضافة حقل')}</span>
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/75 mb-1">
                {pick(lang, 'Intitulé exact de votre profil / rôle', 'Your Custom Role Title', 'المسمى الدقيق لملفك / دورك')}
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
                    placeholder={pick(lang, 'Nom du champ (ex: Certification)', 'Field name', 'اسم الحقل (مثال: شهادة)')}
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
                    placeholder={pick(lang, 'Votre réponse', 'Value', 'جوابك')}
                    className="col-span-6 px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomRows((r) => r.filter((_, i) => i !== idx))}
                    className="col-span-1 p-2 text-red-700 hover:bg-red-50 rounded"
                    aria-label={pick(lang, 'Supprimer champ', 'Remove field', 'حذف الحقل')}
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
            ? pick(lang, 'Sauvegarde en cours...', 'Saving...', 'جارٍ الحفظ...')
            : pick(lang, 'Enregistrer & Soumettre mon dossier', 'Save & Submit my dossier', 'حفظ وإرسال ملفي')}
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#0D2537]">
            {pick(lang, 'Mes Commandes (Cash on Delivery)', 'My Orders (Cash on Delivery)', 'طلباتي (الدفع عند التسليم)')}
          </h3>
          {myOrders.length === 0 ? (
            <p className="text-xs text-[#0D2537]/65">
              {pick(lang, 'Aucune commande passée pour le moment.', 'No orders placed yet.', 'لم يتم إجراء أي طلب بعد.')}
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
                      {ord.orderNumber} · {ord.totalMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD
                    </p>
                    <p className="text-xs text-[#0D2537]/70">
                      {pick(lang, 'Statut', 'Status', 'الحالة')}: {orderStatusLabel(lang, ord.status)} · {ord.city}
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
            {pick(lang, 'Mes Réunions Tripartites', 'My Tripartite Meetings', 'اجتماعاتي الثلاثية')}
          </h3>
          {myMeetings.length === 0 ? (
            <p className="text-xs text-[#0D2537]/65">
              {pick(lang, 'Aucune réunion programmée.', 'No meetings scheduled yet.', 'لا توجد اجتماعات مجدولة.')}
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
                    <span className="text-xs text-[#688B44] font-medium">
                      {meetingStatusLabel(lang, mtg.status)}
                    </span>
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

      <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#0D2537]">
          {pick(lang, 'Mes Messages Envoyés (privés)', 'My Sent Messages (private)', 'رسائلي المرسلة (خاصة)')}
        </h3>
        <p className="text-xs text-[#0D2537]/65">
          {pick(lang, 'Visible uniquement par vous et l’administration AGRINEX.', 'Visible only to you and AGRINEX administration.', 'مرئية فقط لك ولإدارة AGRINEX.')}
        </p>
        {myLeads.length === 0 ? (
          <p className="text-xs text-[#0D2537]/65">
            {pick(lang, 'Aucune demande envoyée pour le moment.', 'No inquiries sent yet.', 'لم يتم إرسال أي طلب بعد.')}
          </p>
        ) : (
          <div className="space-y-3">
            {myLeads.map((lead) => (
              <div
                key={lead.id}
                className="p-3.5 rounded-lg bg-[#F8F7F2] border border-[#C49A6C]/25 space-y-1"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#0D2537]">{lead.subject}</p>
                  {lead.createdAt ? (
                    <span className="text-[11px] text-[#0D2537]/55 tabular-nums">
                      {new Date(String(lead.createdAt)).toLocaleDateString(
                        pick(lang, 'fr-FR', 'en-GB', 'ar-MA')
                      )}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-[#0D2537]/75 whitespace-pre-line">{lead.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
