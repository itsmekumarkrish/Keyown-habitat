(function () {
  const API_ENDPOINT =
    window.location.hostname === 'keyownhabitat.com' ||
    window.location.hostname === 'www.keyownhabitat.com' ||
    window.location.hostname.endsWith('.github.io')
      ? 'https://keyown-habitat.itsmekumarkrish.workers.dev/api/offer-inquiry'
      : '/api/offer-inquiry';

  function getFlyerSource() {
    const params = new URLSearchParams(window.location.search);
    return (params.get('src') || params.get('source') || 'ny2027').trim().slice(0, 60) || 'ny2027';
  }

  function normalizeIndianPhone(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      return digits.slice(2);
    }
    return digits.slice(0, 10);
  }

  function buildMailtoFallback(data) {
    const subject = encodeURIComponent('New Year 2027 HOS Offer Inquiry');
    const body = encodeURIComponent(
      [
        `Name: ${data.name}`,
        `Mobile: +91 ${data.phone}`,
        `Email: ${data.email}`,
        `City: ${data.city}`,
        `Participation: ${data.slab}`,
        data.estimateText ? `45-Day Est.: ${data.estimateText}` : '',
        `Timeline: ${data.timeline}`,
        data.notes ? `Notes: ${data.notes}` : ''
      ]
        .filter(Boolean)
        .join('\n')
    );
    return `mailto:hello@keyownhabitat.com?subject=${subject}&body=${body}`;
  }

  const flyerSource = getFlyerSource();
  let selectedCity = 'Bengaluru';
  let selectedAmount = 0;
  let selectedSlot = 'Call ASAP (Today)';
  let lastSubmitted = null;

  function formatInr(num) {
    return '₹' + Math.round(num).toLocaleString('en-IN');
  }

  function parseInrDigits(raw) {
    const digits = String(raw || '').replace(/\D/g, '').slice(0, 8);
    return digits ? parseInt(digits, 10) : 0;
  }

  const formShell = document.getElementById('offer-form-shell');
  const step1Form = document.getElementById('offer-step-1');
  const step2Form = document.getElementById('offer-step-2');
  const successSection = document.getElementById('offer-success');

  const progressLabel = document.getElementById('progress-label');
  const progressPct = document.getElementById('progress-pct');
  const progressFill = document.getElementById('progress-fill');

  const nameInput = document.getElementById('offer-name');
  const phoneInput = document.getElementById('offer-phone');
  const emailInput = document.getElementById('offer-email');
  const otherCityWrap = document.getElementById('other-city-wrap');
  const otherCityInput = document.getElementById('offer-other-city');
  const step1Error = document.getElementById('step1-error');

  const recapName = document.getElementById('recap-name');
  const recapCity = document.getElementById('recap-city');
  const editStep1Btn = document.getElementById('edit-step1-btn');
  const backBtn = document.getElementById('back-btn');
  const timelineSelect = document.getElementById('offer-timeline');
  const notesInput = document.getElementById('offer-notes');
  const notesCount = document.getElementById('notes-count');
  const amountInput = document.getElementById('offer-amount');
  const estGain = document.getElementById('est-gain');
  const estTotal = document.getElementById('est-total');
  const websiteInput = document.getElementById('offer-website');
  const step2Error = document.getElementById('step2-error');
  const step2ErrorText = document.getElementById('step2-error-text');
  const fallbackEmailLink = document.getElementById('fallback-email-link');
  const submitBtn = document.getElementById('submit-btn');
  const submitBtnLabel = document.getElementById('submit-btn-label');

  const successTitle = document.getElementById('success-title');
  const successSub = document.getElementById('success-sub');
  const successRef = document.getElementById('success-ref');
  const sumName = document.getElementById('sum-name');
  const sumCity = document.getElementById('sum-city');
  const sumSlab = document.getElementById('sum-slab');
  const sumEstimate = document.getElementById('sum-estimate');
  const sumTimeline = document.getElementById('sum-timeline');
  const sumNotesRow = document.getElementById('sum-notes-row');
  const sumNotes = document.getElementById('sum-notes');

  const scheduleCallToggle = document.getElementById('schedule-call-toggle');
  const callSchedulerBox = document.getElementById('call-scheduler-box');
  const confirmCallBtn = document.getElementById('confirm-call-btn');
  const callSlotStatus = document.getElementById('call-slot-status');
  const resetBtn = document.getElementById('reset-btn');

  function setStep(step) {
    if (step === 1) {
      formShell.classList.remove('is-hidden');
      successSection.classList.add('is-hidden');
      step1Form.classList.remove('is-hidden');
      step2Form.classList.add('is-hidden');
      progressLabel.textContent = 'Step 1 of 2 — Your Details';
      progressPct.textContent = '50%';
      progressFill.style.width = '50%';
    } else if (step === 2) {
      formShell.classList.remove('is-hidden');
      successSection.classList.add('is-hidden');
      step1Form.classList.add('is-hidden');
      step2Form.classList.remove('is-hidden');
      progressLabel.textContent = 'Step 2 of 2 — Offer Interest';
      progressPct.textContent = '100%';
      progressFill.style.width = '100%';
    } else {
      formShell.classList.add('is-hidden');
      successSection.classList.remove('is-hidden');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showStep1Error(msg) {
    if (!msg) {
      step1Error.classList.add('is-hidden');
      step1Error.textContent = '';
      return;
    }
    step1Error.textContent = msg;
    step1Error.classList.remove('is-hidden');
  }

  function showStep2Error(msg, fallbackData) {
    if (!msg) {
      step2Error.classList.add('is-hidden');
      step2ErrorText.textContent = '';
      if (fallbackEmailLink) fallbackEmailLink.classList.add('is-hidden');
      return;
    }
    step2ErrorText.textContent = msg;
    if (fallbackEmailLink) {
      if (fallbackData) {
        fallbackEmailLink.href = buildMailtoFallback(fallbackData);
        fallbackEmailLink.classList.remove('is-hidden');
      } else {
        fallbackEmailLink.classList.add('is-hidden');
      }
    }
    step2Error.classList.remove('is-hidden');
    step2Error.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function resolvedCity() {
    return selectedCity === 'Other' ? otherCityInput.value.trim() : selectedCity;
  }

  // City segmented toggle
  document.querySelectorAll('[data-city]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCity = btn.getAttribute('data-city');
      document.querySelectorAll('[data-city]').forEach((el) => {
        const active = el === btn;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      otherCityWrap.classList.toggle('is-hidden', selectedCity !== 'Other');
      showStep1Error('');
    });
  });

  function updateEstimateDisplay(amount) {
    if (!amount || amount < 9999) {
      estGain.textContent = 'Min ₹9,999';
      estTotal.textContent = 'Up to 25%*';
      return;
    }
    const gain = Math.round(amount * 0.25);
    const total = amount + gain;
    estGain.textContent = `+${formatInr(gain)}`;
    estTotal.textContent = formatInr(total);
  }

  function syncAmountPresetHighlight(amount) {
    document.querySelectorAll('[data-amount]').forEach((el) => {
      el.classList.toggle('is-active', Number(el.getAttribute('data-amount')) === amount);
    });
  }

  // Rupee preset pills
  document.querySelectorAll('[data-amount]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedAmount = Number(btn.getAttribute('data-amount')) || 70000;
      amountInput.value = selectedAmount.toLocaleString('en-IN');
      syncAmountPresetHighlight(selectedAmount);
      updateEstimateDisplay(selectedAmount);
      showStep2Error('');
    });
  });

  // Custom Rupee input
  amountInput.addEventListener('input', () => {
    const num = parseInrDigits(amountInput.value);
    selectedAmount = num;
    amountInput.value = num > 0 ? num.toLocaleString('en-IN') : '';
    syncAmountPresetHighlight(selectedAmount);
    updateEstimateDisplay(selectedAmount);
    showStep2Error('');
  });

  updateEstimateDisplay(selectedAmount);

  // Callback slot pills
  document.querySelectorAll('[data-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSlot = btn.getAttribute('data-slot');
      document.querySelectorAll('[data-slot]').forEach((el) => {
        el.classList.toggle('is-active', el === btn);
      });
    });
  });

  phoneInput.addEventListener('input', () => {
    const cleaned = normalizeIndianPhone(phoneInput.value);
    if (phoneInput.value !== cleaned) {
      phoneInput.value = cleaned;
    }
  });

  notesInput.addEventListener('input', () => {
    notesCount.textContent = `${notesInput.value.length} / 400`;
  });

  // Step 1 submit -> validate and advance to Step 2
  step1Form.addEventListener('submit', (e) => {
    e.preventDefault();
    const cleanName = nameInput.value.trim();
    const cleanPhone = normalizeIndianPhone(phoneInput.value);
    const cleanEmail = emailInput.value.trim().toLowerCase();
    const cleanCity = resolvedCity();

    if (cleanName.length < 2) {
      showStep1Error('Please enter your full name.');
      nameInput.focus();
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      showStep1Error('Please enter a valid 10-digit mobile number.');
      phoneInput.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      showStep1Error('Please enter a valid email address.');
      emailInput.focus();
      return;
    }
    if (cleanCity.length < 2) {
      showStep1Error('Please enter your city.');
      otherCityInput.focus();
      return;
    }

    showStep1Error('');
    recapName.textContent = cleanName;
    recapCity.textContent = cleanCity;
    setStep(2);
  });

  editStep1Btn.addEventListener('click', () => {
    showStep2Error('');
    setStep(1);
  });

  backBtn.addEventListener('click', () => {
    showStep2Error('');
    setStep(1);
  });

  // Step 2 submit -> POST to /api/offer-inquiry
  step2Form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amountNum = parseInrDigits(amountInput.value);
    if (!amountNum || amountNum < 9999) {
      showStep2Error('Please select or enter a participation amount of at least ₹9,999.');
      amountInput.focus();
      return;
    }

    const gainNum = Math.round(amountNum * 0.25);
    const totalNum = amountNum + gainNum;
    const formattedAmount = formatInr(amountNum);
    const estimateText = `Up to ${formatInr(totalNum)}* (+${formatInr(gainNum)} in 45 days)`;

    const payload = {
      name: nameInput.value.trim(),
      phone: normalizeIndianPhone(phoneInput.value),
      email: emailInput.value.trim().toLowerCase(),
      city: resolvedCity(),
      amount: amountNum,
      slab: formattedAmount,
      estimateText,
      timeline: timelineSelect.value,
      notes: notesInput.value.trim().slice(0, 400),
      source: flyerSource,
      website: websiteInput.value
    };

    showStep2Error('');
    submitBtn.disabled = true;
    backBtn.disabled = true;
    submitBtnLabel.textContent = 'Submitting…';

    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Could not submit your inquiry right now.');
      }

      lastSubmitted = {
        ...payload,
        refId: data.refId
      };

      const firstName = payload.name.split(' ')[0] || 'there';
      successTitle.textContent = `Thank You, ${firstName}!`;
      if (data.channels?.customerEmail?.sent) {
        successSub.innerHTML = `Your New Year 2027 HOS Offer inquiry is confirmed. We emailed a copy to <strong>${payload.email.replace(/</g, '&lt;')}</strong>.`;
      } else {
        successSub.innerHTML = `Our advisory team will reach out to <strong>+91 ${payload.phone}</strong> and <strong>${payload.email.replace(/</g, '&lt;')}</strong> shortly.`;
      }

      successRef.textContent = data.refId;
      sumName.textContent = payload.name;
      sumCity.textContent = payload.city;
      sumSlab.textContent = payload.slab;
      sumEstimate.textContent = payload.estimateText;
      sumTimeline.textContent = payload.timeline;
      if (payload.notes) {
        sumNotes.textContent = payload.notes;
        sumNotesRow.classList.remove('is-hidden');
      } else {
        sumNotesRow.classList.add('is-hidden');
      }

      callSchedulerBox.classList.add('is-hidden');
      callSlotStatus.classList.add('is-hidden');
      confirmCallBtn.disabled = false;
      confirmCallBtn.textContent = 'Confirm Call Slot';

      setStep(3);
    } catch (err) {
      showStep2Error(err.message, payload);
    } finally {
      submitBtn.disabled = false;
      backBtn.disabled = false;
      submitBtnLabel.textContent = 'Submit & Connect';
    }
  });

  scheduleCallToggle.addEventListener('click', () => {
    callSchedulerBox.classList.toggle('is-hidden');
  });

  confirmCallBtn.addEventListener('click', async () => {
    if (!lastSubmitted) return;
    confirmCallBtn.disabled = true;
    confirmCallBtn.textContent = 'Scheduling…';
    callSlotStatus.classList.add('is-hidden');

    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...lastSubmitted,
          action: 'schedule_call',
          callSlot: selectedSlot
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Could not confirm slot.');
      }

      callSlotStatus.textContent = `Call scheduled (${selectedSlot}). Our advisor will reach you on +91 ${lastSubmitted.phone}.`;
      callSlotStatus.classList.remove('is-hidden');
      confirmCallBtn.textContent = 'Slot Confirmed';
    } catch (err) {
      callSlotStatus.textContent = `${err.message} Please email hello@keyownhabitat.com.`;
      callSlotStatus.classList.remove('is-hidden');
      confirmCallBtn.disabled = false;
      confirmCallBtn.textContent = 'Confirm Call Slot';
    }
  });

  resetBtn.addEventListener('click', () => {
    nameInput.value = '';
    phoneInput.value = '';
    emailInput.value = '';
    otherCityInput.value = '';
    notesInput.value = '';
    notesCount.textContent = '0 / 400';
    selectedAmount = 0;
    amountInput.value = '';
    syncAmountPresetHighlight(0);
    updateEstimateDisplay(0);
    lastSubmitted = null;
    setStep(1);
  });
})();
