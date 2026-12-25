import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { PLAN_TIERS, SERVICES, STUDIO_CONTACT } from '../data/studioData';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  classifyMediaFile,
  computeEstimateSummary,
  formatPkr,
  generateReferenceCode,
  INQUIRY_FIELD_LIMITS,
  MAX_UPLOAD_FILES,
  validateInquiryForm,
  validateStudioContact,
  type EditableStudioContact,
  type InquiryFormData,
  type UploadedFileEntry,
} from '../utils/royalLogic';
import { isCloudUploadConfigured, uploadMediaFileToCloud } from '../utils/mediaUpload';
import { MediaUploadField, type SelectedMediaItem } from './MediaUploadField';

export interface InquiryPrefill {
  serviceId?: string;
  planId?: string;
  brief?: string;
  version: number;
}

interface ContactSectionProps {
  prefill?: InquiryPrefill | null;
  studioContact: EditableStudioContact;
  onUpdateStudioContact: (next: EditableStudioContact) => void;
  onResetStudioContact: () => void;
}

const INITIAL_FORM_DATA: InquiryFormData = {
  name: '',
  whatsapp: '',
  serviceId: 'youtube',
  planId: 'flagship',
  urgentTurnaround: false,
  brief: '',
};

interface PreparedWhatsAppDraft {
  referenceCode: string;
  name: string;
  whatsapp: string;
  serviceTitle: string;
  planName: string;
  urgentTurnaround: boolean;
  uploadedFiles: UploadedFileEntry[];
  localFileNames: string[];
  brief: string;
  totalPrice: number;
  deliveryWindow: string;
}

function ContactSectionInner({
  prefill = null,
  studioContact,
  onUpdateStudioContact,
  onResetStudioContact,
}: ContactSectionProps) {
  const [formData, setFormData] = useState<InquiryFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryFormData, string>>>({});

  useEffect(() => {
    if (!prefill) return;
    setFormData((prev) => ({
      ...prev,
      ...(prefill.serviceId !== undefined ? { serviceId: prefill.serviceId } : {}),
      ...(prefill.planId !== undefined ? { planId: prefill.planId } : {}),
      ...(prefill.brief !== undefined ? { brief: prefill.brief } : {}),
    }));
    setDraft(null);
  }, [prefill]);
  const [draft, setDraft] = useState<PreparedWhatsAppDraft | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [mediaItems, setMediaItems] = useState<SelectedMediaItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const waLaunchRef = useRef<HTMLAnchorElement | null>(null);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const cloudConfigured = useMemo(() => isCloudUploadConfigured(), []);

  useEffect(() => {
    const controllers = abortControllersRef.current;
    const previews = previewUrlsRef.current;
    return () => {
      controllers.forEach((ctrl) => ctrl.abort());
      controllers.clear();
      previews.forEach((url) => URL.revokeObjectURL(url));
      previews.clear();
    };
  }, []);

  // Editable studio WhatsApp & business email state
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [draftContact, setDraftContact] = useState<EditableStudioContact>(studioContact);
  const [contactErrors, setContactErrors] = useState<
    Partial<Record<keyof EditableStudioContact, string>>
  >({});
  const [contactSavedNotice, setContactSavedNotice] = useState(false);

  const selectedService = SERVICES.find((s) => s.id === formData.serviceId) ?? SERVICES[0];
  const selectedPlan = PLAN_TIERS.find((p) => p.id === formData.planId);

  const estimate = useMemo(() => {
    const base = selectedPlan ? selectedPlan.price : selectedService.startingPrice;
    const windowLabel = selectedPlan ? selectedPlan.turnaround : selectedService.turnaround;
    return computeEstimateSummary(base, formData.urgentTurnaround, windowLabel);
  }, [selectedPlan, selectedService, formData.urgentTurnaround]);

  const currentUploadedFiles = useMemo<UploadedFileEntry[]>(
    () =>
      mediaItems
        .filter((item) => item.status === 'uploaded' && Boolean(item.uploadedUrl))
        .map((item) => ({
          name: item.file.name,
          size: item.file.size,
          kind: item.kind,
          url: item.uploadedUrl!,
        })),
    [mediaItems],
  );

  const currentLocalFileNames = useMemo<string[]>(
    () =>
      mediaItems
        .filter((item) => item.status !== 'uploaded')
        .map((item) => item.file.name),
    [mediaItems],
  );

  const directWhatsAppUrl = useMemo(
    () =>
      buildWhatsAppUrl(studioContact.whatsappDisplay, {
        name: formData.name,
        whatsapp: formData.whatsapp,
        serviceTitle: selectedService.title,
        planName: selectedPlan?.name ?? 'Single Project Rate',
        urgentTurnaround: formData.urgentTurnaround,
        deliveryWindow: estimate.deliveryWindow,
        totalPrice: estimate.totalPrice,
        uploadedFiles: currentUploadedFiles,
        localFileNames: currentUploadedFiles.length === 0 ? currentLocalFileNames : undefined,
        brief: formData.brief,
      }),
    [
      studioContact.whatsappDisplay,
      formData.name,
      formData.whatsapp,
      formData.brief,
      formData.urgentTurnaround,
      selectedService,
      selectedPlan,
      estimate,
      currentUploadedFiles,
      currentLocalFileNames,
    ],
  );

  const preparedMessage = useMemo(() => {
    if (!draft) return '';
    return buildWhatsAppMessage({
      referenceCode: draft.referenceCode,
      name: draft.name,
      whatsapp: draft.whatsapp,
      serviceTitle: draft.serviceTitle,
      planName: draft.planName,
      urgentTurnaround: draft.urgentTurnaround,
      deliveryWindow: draft.deliveryWindow,
      totalPrice: draft.totalPrice,
      uploadedFiles: draft.uploadedFiles,
      localFileNames: draft.localFileNames,
      brief: draft.brief,
    });
  }, [draft]);

  const preparedWhatsAppUrl = useMemo(() => {
    if (!draft) return '';
    return buildWhatsAppUrl(studioContact.whatsappDisplay, {
      referenceCode: draft.referenceCode,
      name: draft.name,
      whatsapp: draft.whatsapp,
      serviceTitle: draft.serviceTitle,
      planName: draft.planName,
      urgentTurnaround: draft.urgentTurnaround,
      deliveryWindow: draft.deliveryWindow,
      totalPrice: draft.totalPrice,
      uploadedFiles: draft.uploadedFiles,
      localFileNames: draft.localFileNames,
      brief: draft.brief,
    });
  }, [draft, studioContact.whatsappDisplay]);

  const updateField = <K extends keyof InquiryFormData>(key: K, value: InquiryFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const mediaItemsRef = useRef<SelectedMediaItem[]>(mediaItems);
  mediaItemsRef.current = mediaItems;

  const handleAddFiles = useCallback((fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const currentItems = mediaItemsRef.current;
    const incoming = Array.from(fileList);
    const rejectedMessages: string[] = [];
    const remainingSlots = Math.max(0, MAX_UPLOAD_FILES - currentItems.length);

    if (remainingSlots === 0) {
      setUploadError(`You can select up to ${MAX_UPLOAD_FILES} files per inquiry.`);
      return;
    }

    const existingKeys = new Set(
      currentItems.map((item) => `${item.file.name}-${item.file.size}-${item.file.lastModified}`),
    );
    const additions: SelectedMediaItem[] = [];

    for (const file of incoming) {
      if (additions.length >= remainingSlots) {
        rejectedMessages.push(`Only the first ${MAX_UPLOAD_FILES} files were added.`);
        break;
      }

      const key = `${file.name}-${file.size}-${file.lastModified}`;
      if (existingKeys.has(key)) continue;

      const check = classifyMediaFile({ name: file.name, type: file.type, size: file.size });
      if (!check.ok) {
        rejectedMessages.push(check.error);
        continue;
      }

      let previewUrl: string | undefined;
      if (check.kind === 'image') {
        try {
          previewUrl = URL.createObjectURL(file);
          previewUrlsRef.current.add(previewUrl);
        } catch {
          previewUrl = undefined;
        }
      }

      existingKeys.add(key);
      additions.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        kind: check.kind,
        previewUrl,
        status: 'ready',
        progress: 0,
      });
    }

    if (additions.length > 0) {
      setMediaItems((prev) => [...prev, ...additions]);
    }
    setUploadError(rejectedMessages.length > 0 ? rejectedMessages[0] : null);
  }, []);

  const handleRemoveMediaItem = useCallback((id: string) => {
    const controller = abortControllersRef.current.get(id);
    if (controller) {
      controller.abort();
      abortControllersRef.current.delete(id);
    }

    setMediaItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
    setUploadError(null);
  }, []);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(studioContact.whatsappDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2200);
    } catch {
      setCopiedPhone(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2200);
    } catch {
      setCopiedMessage(false);
    }
  };

  const handleOpenContactEdit = () => {
    setDraftContact(studioContact);
    setContactErrors({});
    setContactSavedNotice(false);
    setIsEditingContact(true);
  };

  const handleCancelContactEdit = () => {
    setDraftContact(studioContact);
    setContactErrors({});
    setIsEditingContact(false);
  };

  const handleSaveContactEdit = () => {
    const cleaned: EditableStudioContact = {
      whatsappDisplay: draftContact.whatsappDisplay.trim(),
      email: draftContact.email.trim(),
    };
    const validation = validateStudioContact(cleaned);
    if (!validation.valid) {
      setContactErrors(validation.errors);
      return;
    }
    onUpdateStudioContact(cleaned);
    setContactErrors({});
    setIsEditingContact(false);
    setContactSavedNotice(true);
    window.setTimeout(() => setContactSavedNotice(false), 3000);
  };

  const handleResetContactDetails = () => {
    onResetStudioContact();
    setDraftContact({
      whatsappDisplay: STUDIO_CONTACT.whatsappDisplay,
      email: STUDIO_CONTACT.email,
    });
    setContactErrors({});
    setIsEditingContact(false);
    setContactSavedNotice(true);
    window.setTimeout(() => setContactSavedNotice(false), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) return;

    const validation = validateInquiryForm(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setUploadError(null);

    let finalUploadedFiles: UploadedFileEntry[] = [...currentUploadedFiles];
    let finalLocalNames: string[] = [];

    const pendingItems = mediaItems.filter((item) => item.status !== 'uploaded');

    if (pendingItems.length > 0 && cloudConfigured) {
      setIsUploading(true);
      let hadError = false;

      for (const pending of pendingItems) {
        const controller = new AbortController();
        abortControllersRef.current.set(pending.id, controller);

        setMediaItems((prev) =>
          prev.map((item) =>
            item.id === pending.id
              ? { ...item, status: 'uploading', progress: 2, error: undefined }
              : item,
          ),
        );

        try {
          const uploaded = await uploadMediaFileToCloud(
            pending.file,
            pending.kind,
            (percent) => {
              setMediaItems((prev) =>
                prev.map((item) =>
                  item.id === pending.id ? { ...item, progress: percent } : item,
                ),
              );
            },
            controller.signal,
          );

          abortControllersRef.current.delete(pending.id);
          setMediaItems((prev) =>
            prev.map((item) =>
              item.id === pending.id
                ? { ...item, status: 'uploaded', progress: 100, uploadedUrl: uploaded.url }
                : item,
            ),
          );
          finalUploadedFiles.push(uploaded);
        } catch (err) {
          abortControllersRef.current.delete(pending.id);
          const msg = err instanceof Error ? err.message : 'Upload failed.';
          setMediaItems((prev) =>
            prev.map((item) =>
              item.id === pending.id ? { ...item, status: 'error', error: msg } : item,
            ),
          );
          setUploadError(msg);
          hadError = true;
        }
      }

      setIsUploading(false);
      if (hadError) {
        return;
      }
    } else if (pendingItems.length > 0 && !cloudConfigured) {
      finalLocalNames = pendingItems.map((item) => item.file.name);
      finalUploadedFiles = [];
    }

    const referenceCode = generateReferenceCode(formData.name, Date.now());
    const nextDraft: PreparedWhatsAppDraft = {
      referenceCode,
      name: formData.name.trim(),
      whatsapp: formData.whatsapp.trim(),
      serviceTitle: selectedService.title,
      planName: selectedPlan?.name ?? 'Single Project Rate',
      urgentTurnaround: formData.urgentTurnaround,
      uploadedFiles: finalUploadedFiles,
      localFileNames: finalLocalNames,
      brief: formData.brief.trim(),
      totalPrice: estimate.totalPrice,
      deliveryWindow: estimate.deliveryWindow,
    };

    const launchUrl = buildWhatsAppUrl(studioContact.whatsappDisplay, {
      referenceCode: nextDraft.referenceCode,
      name: nextDraft.name,
      whatsapp: nextDraft.whatsapp,
      serviceTitle: nextDraft.serviceTitle,
      planName: nextDraft.planName,
      urgentTurnaround: nextDraft.urgentTurnaround,
      deliveryWindow: nextDraft.deliveryWindow,
      totalPrice: nextDraft.totalPrice,
      uploadedFiles: nextDraft.uploadedFiles,
      localFileNames: nextDraft.localFileNames,
      brief: nextDraft.brief,
    });

    setCopiedMessage(false);
    setDraft(nextDraft);

    // Open WhatsApp directly on synchronous submits (avoids window.open)
    if (pendingItems.length === 0 || !cloudConfigured) {
      if (waLaunchRef.current) {
        waLaunchRef.current.href = launchUrl;
        waLaunchRef.current.click();
      }
    }
  };

  const handleEditDetails = () => {
    setDraft(null);
    setCopiedMessage(false);
  };

  return (
    <section
      id="contact"
      className="scroll-mt-16 py-20 sm:py-28 bg-[#0D0D11] border-t border-[#D4AF37]/12"
    >
      {/* Hidden native anchor used to open WhatsApp on valid form submit without window.open */}
      <a
        ref={waLaunchRef}
        href={directWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      >
        Launch WhatsApp
      </a>

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: Direct Channels & Estimate Summary */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <p className="text-[13px] tracking-[0.14em] text-[#D4AF37] uppercase">
                Start a Project
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F1E8] leading-tight">
                Reserve Your Editing Slot
              </h2>
              <p className="text-[15px] leading-relaxed text-[#A9A295] max-w-md">
                Upload your videos or photos directly from your phone gallery—no Drive links
                required—and send your inquiry straight to our WhatsApp studio desk.
              </p>
            </div>

            {/* Live Estimate Readout */}
            <div className="rounded-xl bg-[#14141A] royal-hairline p-6 space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[13px] text-[#A9A295]">Estimated Starting Budget (PKR)</span>
                <span className="font-mono tabular-nums text-2xl font-medium text-[#EDD27B] whitespace-nowrap">
                  {formatPkr(estimate.totalPrice)}
                </span>
              </div>
              <div className="pt-4 border-t border-white/8 space-y-2.5 text-[14px]">
                <div className="flex justify-between gap-4">
                  <span className="text-[#A9A295]">Selected service</span>
                  <span className="text-[#F5F1E8] text-right">{selectedService.title}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#A9A295]">Package tier</span>
                  <span className="text-[#F5F1E8] text-right">
                    {selectedPlan ? selectedPlan.name : 'Single Project'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#A9A295]">Delivery window</span>
                  <span className="text-[#F5F1E8] text-right">{estimate.deliveryWindow}</span>
                </div>
                {estimate.rushFee > 0 && (
                  <div className="flex justify-between gap-4 font-mono tabular-nums text-[13px] text-[#EDD27B]">
                    <span>Priority 24h express (+35%)</span>
                    <span>+{formatPkr(estimate.rushFee)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Direct WhatsApp & Contact Details */}
            <div className="space-y-3">
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[50px] px-6 py-3 rounded-md bg-gold-metallic text-[#070709] text-[14px] font-semibold inline-flex items-center justify-center gap-2.5 transition-transform active:scale-[0.98]"
              >
                <MessageCircle className="w-4.5 h-4.5" aria-hidden="true" />
                <span>Chat on WhatsApp Now</span>
              </a>

              {isEditingContact ? (
                <div className="rounded-md bg-[#14141A] royal-hairline p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] tracking-[0.08em] text-[#EDD27B] uppercase">
                      Edit Studio Contact Details
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelContactEdit}
                      aria-label="Cancel editing studio contact details"
                      className="inline-flex items-center justify-center w-8 h-8 rounded text-[#A9A295] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="studio-whatsapp-edit"
                      className="block text-[12px] text-[#D7D1C5]"
                    >
                      WhatsApp Studio Line
                    </label>
                    <input
                      id="studio-whatsapp-edit"
                      type="tel"
                      value={draftContact.whatsappDisplay}
                      onChange={(e) => {
                        setDraftContact((prev) => ({
                          ...prev,
                          whatsappDisplay: e.target.value,
                        }));
                        if (contactErrors.whatsappDisplay) {
                          setContactErrors((prev) => ({ ...prev, whatsappDisplay: undefined }));
                        }
                      }}
                      placeholder="+923455738006"
                      aria-invalid={Boolean(contactErrors.whatsappDisplay)}
                      className="w-full min-h-[44px] px-3.5 rounded-md bg-[#0D0D11] border border-white/12 text-[#F5F1E8] font-mono tabular-nums text-[13px] focus:border-[#D4AF37] transition-colors"
                    />
                    {contactErrors.whatsappDisplay && (
                      <p className="text-[12px] text-[#F29B7E]" role="alert">
                        {contactErrors.whatsappDisplay}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="studio-email-edit"
                      className="block text-[12px] text-[#D7D1C5]"
                    >
                      Business Email
                    </label>
                    <input
                      id="studio-email-edit"
                      type="email"
                      value={draftContact.email}
                      onChange={(e) => {
                        setDraftContact((prev) => ({ ...prev, email: e.target.value }));
                        if (contactErrors.email) {
                          setContactErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="bookings@royaledits.studio"
                      aria-invalid={Boolean(contactErrors.email)}
                      className="w-full min-h-[44px] px-3.5 rounded-md bg-[#0D0D11] border border-white/12 text-[#F5F1E8] text-[13px] focus:border-[#D4AF37] transition-colors"
                    />
                    {contactErrors.email && (
                      <p className="text-[12px] text-[#F29B7E]" role="alert">
                        {contactErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSaveContactEdit}
                      className="flex-1 min-h-[42px] px-4 py-2 rounded-md bg-gold-metallic text-[#070709] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelContactEdit}
                      className="min-h-[42px] px-4 py-2 rounded-md royal-hairline-muted text-[#F5F1E8] text-[13px] hover:border-[#D4AF37]/40 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleResetContactDetails}
                      className="min-h-[42px] px-3 py-2 rounded-md text-[12px] text-[#A9A295] hover:text-[#EDD27B] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 px-4 py-3 rounded-md bg-[#14141A] royal-hairline-muted text-[14px]">
                    <div className="min-w-0">
                      <span className="block text-[12px] text-[#A9A295]">WhatsApp Studio Line</span>
                      <span className="font-mono tabular-nums text-[#F5F1E8] break-all">
                        {studioContact.whatsappDisplay}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded text-[12px] text-[#EDD27B] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedPhone ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenContactEdit}
                        aria-label="Edit WhatsApp number and business email"
                        className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] rounded text-[12px] text-[#A9A295] hover:text-[#EDD27B] hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3 px-1 pt-1 text-[14px] text-[#A9A295]">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Mail
                        className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <a
                          href={`mailto:${studioContact.email}`}
                          className="block text-[#F5F1E8] hover:text-[#EDD27B] transition-colors break-all"
                        >
                          {studioContact.email}
                        </a>
                        <span className="block text-[13px]">{STUDIO_CONTACT.locations}</span>
                      </div>
                    </div>
                  </div>

                  {contactSavedNotice && (
                    <p
                      className="text-[12px] text-[#EDD27B] px-1"
                      role="status"
                      aria-live="polite"
                    >
                      Studio contact details updated.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Column: Validated Inquiry Form or Honest WhatsApp Handoff Panel */}
          <div className="lg:col-span-7">
            {draft ? (
              <div
                className="rounded-2xl bg-[#14141A] royal-hairline p-7 sm:p-10 space-y-6 animate-rise"
                role="status"
                aria-live="polite"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#EDD27B]">
                  <MessageCircle className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <p className="font-mono text-[12px] tracking-wider text-[#EDD27B] uppercase">
                    WhatsApp Message Ready · {draft.referenceCode}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8]">
                    Finish Sending in WhatsApp
                  </h3>
                  <p className="text-[15px] text-[#A9A295] leading-relaxed">
                    Your inquiry has <span className="text-[#F5F1E8]">not been sent yet</span>. We
                    prepared your message for{' '}
                    <span className="font-mono text-[#EDD27B]">
                      {studioContact.whatsappDisplay}
                    </span>
                    —review and tap <strong className="font-semibold text-[#F5F1E8]">Send</strong>{' '}
                    inside WhatsApp.
                    {draft.localFileNames.length > 0 && (
                      <>
                        {' '}
                        Please also attach your{' '}
                        <span className="text-[#F5F1E8]">
                          {draft.localFileNames.length}{' '}
                          {draft.localFileNames.length === 1 ? 'selected file' : 'selected files'}
                        </span>{' '}
                        inside the WhatsApp chat.
                      </>
                    )}
                  </p>
                </div>

                <div className="rounded-xl bg-[#0D0D11] royal-hairline-muted p-5 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[12px] tracking-[0.08em] text-[#D4AF37] uppercase">
                      Prepared Message
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex items-center gap-1.5 text-[12px] text-[#EDD27B] hover:text-[#F5F1E8] transition-colors cursor-pointer"
                    >
                      {copiedMessage ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap break-words font-sans text-[13px] leading-relaxed text-[#D7D1C5]">
                    {preparedMessage}
                  </pre>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={preparedWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[48px] px-6 py-3 rounded-md bg-gold-metallic text-[#070709] text-[14px] font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Open WhatsApp Chat</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleEditDetails}
                    className="min-h-[48px] px-6 py-3 rounded-md royal-hairline text-[#F5F1E8] text-[14px] hover:border-[#D4AF37]/50 transition-colors cursor-pointer"
                  >
                    Edit Inquiry Details
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl bg-[#14141A] royal-hairline-muted p-6 sm:p-9 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="inquiry-name" className="block text-[13px] text-[#D7D1C5]">
                      Full Name or Brand *
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      maxLength={INQUIRY_FIELD_LIMITS.name}
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Amir Hassan"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      className="w-full min-h-[46px] px-4 rounded-md bg-[#0D0D11] border border-white/12 text-[#F5F1E8] placeholder:text-[#6E685D] text-[14px] focus:border-[#D4AF37] transition-colors"
                    />
                    {errors.name && (
                      <p className="text-[12px] text-[#F29B7E]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inquiry-whatsapp" className="block text-[13px] text-[#D7D1C5]">
                      WhatsApp Number (Optional)
                    </label>
                    <input
                      id="inquiry-whatsapp"
                      type="tel"
                      maxLength={INQUIRY_FIELD_LIMITS.whatsapp}
                      value={formData.whatsapp}
                      onChange={(e) => updateField('whatsapp', e.target.value)}
                      placeholder="+923455738006"
                      autoComplete="tel"
                      aria-invalid={Boolean(errors.whatsapp)}
                      className="w-full min-h-[46px] px-4 rounded-md bg-[#0D0D11] border border-white/12 text-[#F5F1E8] placeholder:text-[#6E685D] text-[14px] focus:border-[#D4AF37] transition-colors"
                    />
                    {errors.whatsapp && (
                      <p className="text-[12px] text-[#F29B7E]" role="alert">
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="inquiry-service" className="block text-[13px] text-[#D7D1C5]">
                      Editing Service
                    </label>
                    <select
                      id="inquiry-service"
                      value={formData.serviceId}
                      onChange={(e) => updateField('serviceId', e.target.value)}
                      className="w-full min-h-[46px] px-3 rounded-md bg-[#0D0D11] border border-white/12 text-[#F5F1E8] text-[13px] focus:border-[#D4AF37] transition-colors"
                    >
                      {SERVICES.map((s) => (
                        <option key={s.id} value={s.id} className="bg-[#0D0D11]">
                          {s.title} — {formatPkr(s.startingPrice)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inquiry-plan" className="block text-[13px] text-[#D7D1C5]">
                      Package Option
                    </label>
                    <select
                      id="inquiry-plan"
                      value={formData.planId}
                      onChange={(e) => updateField('planId', e.target.value)}
                      className="w-full min-h-[46px] px-3 rounded-md bg-[#0D0D11] border border-white/12 text-[#F5F1E8] text-[13px] focus:border-[#D4AF37] transition-colors"
                    >
                      <option value="single" className="bg-[#0D0D11]">
                        Single Project Rate
                      </option>
                      {PLAN_TIERS.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#0D0D11]">
                          {p.name} — {formatPkr(p.price)}
                          {p.cadence === 'month' ? '/month' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Direct Gallery Multi-File Upload (replaces Raw Footage / Reference Link) */}
                <MediaUploadField
                  items={mediaItems}
                  onAddFiles={handleAddFiles}
                  onRemoveItem={handleRemoveMediaItem}
                  uploadError={uploadError}
                  cloudConfigured={cloudConfigured}
                  disabled={isUploading}
                />

                <label className="flex items-start gap-3 p-3.5 rounded-md bg-[#0D0D11] border border-white/8 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.urgentTurnaround}
                    onChange={(e) => updateField('urgentTurnaround', e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#D4AF37]"
                  />
                  <span className="text-[13px] leading-snug text-[#D7D1C5]">
                    Priority 24-Hour Express Turnaround{' '}
                    <span className="text-[#A9A295]">(+35% rush fee applied to estimate)</span>
                  </span>
                </label>

                <div className="space-y-1.5">
                  <label htmlFor="inquiry-brief" className="block text-[13px] text-[#D7D1C5]">
                    Project Brief &amp; Creative Direction *
                  </label>
                  <textarea
                    id="inquiry-brief"
                    rows={4}
                    maxLength={INQUIRY_FIELD_LIMITS.brief}
                    value={formData.brief}
                    onChange={(e) => updateField('brief', e.target.value)}
                    placeholder="Tell us the video length, platform (Reels, TikTok, YouTube), target mood, and deadline."
                    aria-invalid={Boolean(errors.brief)}
                    className="w-full p-4 rounded-md bg-[#0D0D11] border border-white/12 text-[#F5F1E8] placeholder:text-[#6E685D] text-[14px] focus:border-[#D4AF37] transition-colors resize-y"
                  />
                  {errors.brief && (
                    <p className="text-[12px] text-[#F29B7E]" role="alert">
                      {errors.brief}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUploading}
                  className="w-full min-h-[50px] px-6 py-3 rounded-md bg-gold-metallic text-[#070709] text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.99] disabled:opacity-70 disabled:cursor-wait cursor-pointer"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Uploading Files...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Submit Inquiry</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export const ContactSection = memo(ContactSectionInner);
