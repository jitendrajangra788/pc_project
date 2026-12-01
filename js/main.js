let PHONE = "919024683436";

const services = {
  "Computer Services": {
    text: "Diagnosis, optimisation, OS setup, virus cleanup, backup and RAM or SSD upgrades for desktops and laptops in Jaipur.",
    points: [
      "System diagnosis for slow startup, freezing and crashes",
      "Windows or Linux setup, with updates and drivers",
      "Virus and malware scans, data backup and transfer",
      "RAM and SSD upgrades, explained before the work starts"
    ]
  },
  "Laptop Services": {
    text: "Laptop repair and doorstep service in Jaipur, including screen, battery and everyday performance problems.",
    points: [
      "Screen and battery replacement",
      "Slow performance, heating and software issues",
      "On-site visits in Jaipur, or bring the laptop in"
    ]
  },
  "Apple Services": {
    text: "MacBook and iMac service in Jaipur. SKYPC is not an Apple-authorised service centre.",
    points: [
      "MacBook and iMac diagnosis and service",
      "Setup, software and everyday performance help",
      "No claim of affiliation with Apple or any other brand"
    ]
  },
  "Printer Services": {
    text: "Printer setup and servicing for homes, professionals and small businesses.",
    points: [
      "Printer setup and sharing on a home or office network",
      "Paper jams, print quality and driver help",
      "Connection over Wi-Fi or cable"
    ]
  },
  "CCTV Services": {
    text: "CCTV installation and support for homes, shops and offices in Jaipur.",
    points: [
      "Camera installation for home, shop or office",
      "Basic CCTV health check on an AMC visit",
      "Support after the system is installed"
    ]
  },
  "Wifi Services": {
    text: "Router setup, weak-signal fixes and network connection for homes and offices in Jaipur.",
    points: [
      "Router configuration and connectivity issues",
      "Printer sharing on the same network",
      "Home and office connections that keep dropping"
    ]
  },
  "AMC Services": {
    text: "Yearly maintenance, repair and support for computers, laptops, printers and IT setup in Jaipur.",
    points: [
      "Regular maintenance so systems keep running",
      "Repair and support for computers, laptops and printers",
      "The package is confirmed on a call before you subscribe"
    ]
  },
  "Custom PC Build": {
    text: "Custom PC builds for gaming, office and creative work in Jaipur — parts chosen for your budget and use.",
    points: [
      "Build advice for gaming, office or editing PCs",
      "Compatible parts, assembly and first setup",
      "Doorstep delivery and install in Jaipur"
    ]
  }
};

const deviceByService = {
  "Computer Services": "Desktop",
  "Laptop Services": "Laptop",
  "Apple Services": "Laptop",
  "Printer Services": "Printer",
  "CCTV Services": "CCTV",
  "Wifi Services": "Router / Network",
  "AMC Services": "Multiple devices",
  "Custom PC Build": "Desktop"
};

const policies = {
  privacy: {
    title: "Privacy policy",
    body: "SKYPC uses your name, mobile number and location only to schedule and deliver IT support. We do not sell your details. Call or email us if you want a booking request deleted."
  },
  terms: {
    title: "Terms and conditions",
    body: "Service is for homes, offices and small businesses in Jaipur, including Durgapura, Vaishali Nagar, Malviya Nagar, Mansarovar, Raja Park, C-Scheme, Jagatpura and Tonk Road. On-site visits, in-office support and remote assistance are available. Call +91 90246 83436 or email support@skypc.in."
  },
  refund: {
    title: "Refund policy",
    body: "If a repair cannot be completed, you do not pay for work that was not done. Any visit charge is confirmed before the technician starts. AMC plans can be discussed with the team before you subscribe."
  }
};

let header;
let menuBtn;
let nav;
let bookForm;
let formGrid;
let formSuccess;
let serviceSelect;
let deviceSelect;
let planInput;
let planChip;
let planChipText;
let serviceDialog;
let policyDialog;
let supportDialog;
let supportForm;
let dialogTitle;
let dialogText;
let dialogPoints;

function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 4);
}

function closeMenu() {
  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
}

function setError(input, message) {
  const field = input.closest(".field");
  const err = field.querySelector(".err");
  field.classList.toggle("is-invalid", Boolean(message));
  err.hidden = !message;
  if (message) err.textContent = message;
}

function showDialog(dialog) {
  if (dialog.open) dialog.close();
  dialog.showModal();
}

function resetSupportOtpUi() {
  const otpField = document.getElementById("supportOtpField");
  const otpInput = document.getElementById("supportOtp");
  const tokenInput = document.getElementById("supportVerifyToken");
  const sendBtn = document.getElementById("supportSendOtp");
  const verifyBtn = document.getElementById("supportVerifyOtp");
  const status = document.getElementById("supportOtpStatus");
  const phoneInput = document.getElementById("supportPhone");
  const note = document.getElementById("supportFormNote");
  if (otpField) otpField.hidden = true;
  if (otpInput) {
    otpInput.value = "";
    setError(otpInput, "");
  }
  if (tokenInput) tokenInput.value = "";
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send OTP";
    sendBtn.hidden = false;
  }
  if (verifyBtn) {
    verifyBtn.disabled = false;
    verifyBtn.textContent = "Verify";
  }
  if (status) {
    status.hidden = true;
    status.textContent = "";
    status.classList.remove("is-error");
  }
  if (note) {
    note.hidden = true;
    note.textContent = "";
    note.classList.remove("is-ok");
  }
  if (phoneInput) phoneInput.closest(".field")?.classList.remove("is-verified");
  const form = document.getElementById("supportForm");
  if (form) form.dataset.otpSent = "0";
}

function openSupportModal() {
  if (!supportDialog) return;
  const form = document.getElementById("supportForm");
  const success = document.getElementById("supportFormSuccess");
  const note = document.getElementById("supportFormNote");
  const submit = document.getElementById("supportSubmit");
  if (form) form.hidden = false;
  if (success) success.hidden = true;
  if (note) {
    note.hidden = true;
    note.textContent = "";
    note.classList.remove("is-ok");
  }
  if (submit) {
    submit.disabled = false;
    submit.textContent = "Send request";
  }
  resetSupportOtpUi();
  showDialog(supportDialog);
}

function wireSupportModal() {
  supportDialog = document.getElementById("supportDialog");
  supportForm = document.getElementById("supportForm");
  if (!supportDialog || !supportForm || supportForm.dataset.wired === "1") return;
  supportForm.dataset.wired = "1";

  const nameInput = document.getElementById("supportName");
  const phoneInput = document.getElementById("supportPhone");
  const otpInput = document.getElementById("supportOtp");
  const otpField = document.getElementById("supportOtpField");
  const tokenInput = document.getElementById("supportVerifyToken");
  const sendBtn = document.getElementById("supportSendOtp");
  const verifyBtn = document.getElementById("supportVerifyOtp");
  const otpStatus = document.getElementById("supportOtpStatus");
  const issueInput = document.getElementById("supportIssue");
  const note = document.getElementById("supportFormNote");
  const success = document.getElementById("supportFormSuccess");
  const submit = document.getElementById("supportSubmit");

  let otpCooldownTimer = null;
  let verifiedPhone = "";
  let otpRequired = true;

  async function refreshOtpRequirement() {
    try {
      const response = await fetch("/api/otp/status", { headers: { Accept: "application/json" } });
      const data = await response.json().catch(() => ({}));
      otpRequired = Boolean(data.configured);
    } catch {
      otpRequired = true;
    }
    if (sendBtn) sendBtn.hidden = !otpRequired;
    if (!otpRequired) {
      if (otpField) otpField.hidden = true;
      setOtpStatus("");
    }
  }

  refreshOtpRequirement();

  function setOtpStatus(message, isError) {
    if (otpStatus) {
      if (!message) {
        otpStatus.hidden = true;
        otpStatus.textContent = "";
        otpStatus.classList.remove("is-error");
      } else {
        otpStatus.hidden = false;
        otpStatus.textContent = message;
        otpStatus.classList.toggle("is-error", Boolean(isError));
      }
    }
    // Keep send/verify errors visible even before OTP field opens.
    if (note && isError && message) {
      note.hidden = false;
      note.classList.remove("is-ok");
      note.textContent = message;
    } else if (note && !isError) {
      note.hidden = true;
      note.textContent = "";
    }
  }

  function otpSentOnce() {
    return supportForm.dataset.otpSent === "1";
  }

  function clearVerification() {
    verifiedPhone = "";
    supportForm.dataset.otpSent = "0";
    if (tokenInput) tokenInput.value = "";
    phoneInput.closest(".field")?.classList.remove("is-verified");
    if (otpField) otpField.hidden = true;
    if (otpInput) otpInput.value = "";
    setOtpStatus("");
    if (sendBtn) sendBtn.textContent = "Send OTP";
  }

  function startCooldown(seconds) {
    if (!sendBtn) return;
    let left = Number(seconds) || 45;
    sendBtn.disabled = true;
    sendBtn.textContent = "Resend in " + left + "s";
    clearInterval(otpCooldownTimer);
    otpCooldownTimer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(otpCooldownTimer);
        sendBtn.disabled = false;
        sendBtn.textContent = otpSentOnce() || verifiedPhone ? "Resend OTP" : "Send OTP";
        return;
      }
      sendBtn.textContent = "Resend in " + left + "s";
    }, 1000);
  }

  phoneInput.addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 10);
    setError(event.target, "");
    if (otpSentOnce || verifiedPhone) clearVerification();
  });
  if (otpInput) {
    otpInput.addEventListener("input", (event) => {
      event.target.value = event.target.value.replace(/\D/g, "").slice(0, 6);
      setError(event.target, "");
    });
  }
  [nameInput, issueInput].forEach((input) => {
    input.addEventListener("input", () => setError(input, ""));
  });

  if (sendBtn) {
    sendBtn.addEventListener("click", async () => {
      const phone = phoneInput.value.replace(/\D/g, "");
      setError(phoneInput, /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit mobile number.");
      if (!/^[6-9]\d{9}$/.test(phone)) {
        phoneInput.focus();
        return;
      }

      const isResend = otpSentOnce();
      sendBtn.disabled = true;
      sendBtn.textContent = isResend ? "Resending…" : "Sending…";
      setOtpStatus("");

      try {
        const response = await fetch("/api/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ phone, resend: isResend })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Could not send OTP.");

        supportForm.dataset.otpSent = "1";
        if (otpField) otpField.hidden = false;
        if (otpInput) {
          otpInput.value = "";
          otpInput.focus();
        }
        setOtpStatus(data.message || "OTP sent.", false);
        startCooldown(data.cooldownSec || 45);
      } catch (error) {
        setOtpStatus(error.message || "Could not send OTP.", true);
        sendBtn.disabled = false;
        sendBtn.textContent = otpSentOnce() ? "Resend OTP" : "Send OTP";
      }
    });
  }

  if (verifyBtn && otpInput) {
    verifyBtn.addEventListener("click", async () => {
      const phone = phoneInput.value.replace(/\D/g, "");
      const otp = otpInput.value.replace(/\D/g, "");
      setError(phoneInput, /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit mobile number.");
      setError(otpInput, /^\d{4,6}$/.test(otp) ? "" : "Enter the OTP sent to your phone.");
      if (!/^[6-9]\d{9}$/.test(phone) || !/^\d{4,6}$/.test(otp)) return;

      verifyBtn.disabled = true;
      verifyBtn.textContent = "Verifying…";
      setOtpStatus("");

      try {
        const response = await fetch("/api/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ phone, otp })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "OTP verification failed.");

        verifiedPhone = phone;
        if (tokenInput) tokenInput.value = data.verifyToken || "";
        phoneInput.closest(".field")?.classList.add("is-verified");
        if (otpField) otpField.hidden = true;
        setOtpStatus(data.message || "Phone verified.", false);
        if (sendBtn) {
          clearInterval(otpCooldownTimer);
          sendBtn.disabled = true;
          sendBtn.textContent = "Verified";
        }
      } catch (error) {
        setOtpStatus(error.message || "OTP verification failed.", true);
      } finally {
        verifyBtn.disabled = false;
        verifyBtn.textContent = "Verify";
      }
    });
  }

  supportForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const phone = phoneInput.value.replace(/\D/g, "");
    const issue = issueInput.value.trim();
    const verifyToken = tokenInput ? tokenInput.value.trim() : "";

    setError(nameInput, name.length < 2 ? "Please enter your name." : "");
    setError(phoneInput, /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit mobile number.");
    setError(issueInput, issue.length < 3 ? "Please describe the issue." : "");

    if (otpRequired && /^[6-9]\d{9}$/.test(phone) && (!verifyToken || verifiedPhone !== phone)) {
      setOtpStatus("Verify your phone with OTP before submitting.", true);
      if (otpField) otpField.hidden = false;
      if (sendBtn && !sendBtn.disabled) sendBtn.focus();
      return;
    }

    const invalid = supportForm.querySelector(".is-invalid");
    if (invalid) {
      invalid.querySelector("input, textarea").focus();
      return;
    }

    note.hidden = true;
    note.classList.remove("is-ok");
    submit.disabled = true;
    submit.textContent = "Sending…";

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, phone, issue, verifyToken })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not send request.");

      if (!data.emailed) {
        const wa =
          data.whatsappUrl ||
          (() => {
            const url = new URL("https://wa.me/919024683436");
            url.searchParams.set(
              "text",
              ["SKYPC Support Request", "", "Name: " + name, "Phone: " + phone, "Issue: " + issue].join("\n")
            );
            return url.toString();
          })();
        window.open(wa, "_blank", "noopener");
      }

      supportForm.hidden = true;
      success.hidden = false;
      supportForm.reset();
      resetSupportOtpUi();
      verifiedPhone = "";
      trackClick("support");
    } catch (error) {
      note.hidden = false;
      note.textContent = error.message || "Could not send. Please try WhatsApp.";
      submit.disabled = false;
      submit.textContent = "Send request";
    }
  });
}

function hydrateCmsServices() {
  const node = document.getElementById("cms-services-data");
  if (!node) return;
  try {
    const list = JSON.parse(node.textContent || "[]");
    if (!Array.isArray(list)) return;
    list.forEach((item) => {
      if (!item || !item.name) return;
      services[item.name] = {
        text: item.fullDescription || item.shortDescription || "",
        points: Array.isArray(item.features) ? item.features : [],
        imageUrl: item.imageUrl || ""
      };
    });
  } catch (error) {
    console.warn("cms services hydrate failed", error);
  }
}

function openService(name) {
  const service = services[name];
  let card = null;
  document.querySelectorAll(".svc [data-service]").forEach((button) => {
    if (button.dataset.service === name) card = button.closest(".svc");
  });
  if (!service && !card) return;
  dialogTitle.textContent = name || (card ? card.querySelector("h3").textContent : "");
  dialogText.textContent = (service && service.text) || (card ? card.querySelector("p").textContent : "");
  dialogPoints.replaceChildren();
  const points = service && service.points && service.points.length
    ? service.points
    : [card ? card.querySelector("p").textContent : ""];
  points.forEach((point) => {
    const li = document.createElement("li");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    icon.setAttribute("class", "icon");
    icon.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#i-check");
    icon.append(use);
    const span = document.createElement("span");
    span.textContent = point;
    li.append(icon, span);
    dialogPoints.append(li);
  });
  showDialog(serviceDialog);
}

function selectPlan(name) {
  if (!bookForm || !serviceSelect || !planInput) {
    location.href = "/book?plan=" + encodeURIComponent(name);
    return;
  }
  planInput.value = name;
  planChip.hidden = false;
  planChipText.textContent = name + " selected";
  const amcOption = Array.prototype.find.call(serviceSelect.options, (option) => /amc/i.test(option.value));
  serviceSelect.value = amcOption ? amcOption.value : serviceSelect.options[0].value;
  deviceSelect.value = "Multiple devices";
  const booking = document.getElementById("booking");
  if (booking) booking.scrollIntoView({ behavior: "smooth" });
}

function syncServiceSelectOptions() {
  if (!serviceSelect) return;
  const names = Object.keys(services);
  if (!names.length) return;
  const current = serviceSelect.value;
  const existing = new Set(Array.prototype.map.call(serviceSelect.options, (option) => option.value));
  names.forEach((name) => {
    if (existing.has(name)) return;
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    serviceSelect.append(option);
  });
  if (current) serviceSelect.value = current;
}

export function bootSite() {
  if (typeof document === "undefined") return function () {};
  hydrateCmsServices();
  header = document.querySelector(".site-header");
  menuBtn = document.getElementById("menuBtn");
  nav = document.getElementById("siteNav");
  bookForm = document.getElementById("bookForm");
  formGrid = document.getElementById("formGrid");
  formSuccess = document.getElementById("formSuccess");
  serviceSelect = document.getElementById("service");
  deviceSelect = document.getElementById("device");
  planInput = document.getElementById("planInput");
  planChip = document.getElementById("planChip");
  planChipText = document.getElementById("planChipText");
  serviceDialog = document.getElementById("serviceDialog");
  policyDialog = document.getElementById("policyDialog");
  supportDialog = document.getElementById("supportDialog");
  supportForm = document.getElementById("supportForm");
  dialogTitle = document.getElementById("dialogTitle");
  dialogText = document.getElementById("dialogText");
  dialogPoints = document.getElementById("dialogPoints");
  syncServiceSelectOptions();
  wireSupportModal();
  wireDialogBackdropClose(
    serviceDialog,
    policyDialog,
    supportDialog,
    document.getElementById("comingSoonDialog")
  );
  wireComingSoonModal();
  if (!header || !menuBtn || !nav) return function () {};

  const meta = document.querySelector('meta[name="description"]');
  originalTitle = document.title;
  originalDescription = meta ? meta.content : "";

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("nav-open", open);
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

  const onKey = (event) => {
    if (event.key === "Escape") {
      closeMenu();
      closeHeaderSearch();
    }
  };
  const onResize = () => {
    if (window.innerWidth > 1080) closeMenu();
  };
  const onBodyClick = (event) => {
    const closer = event.target.closest("[data-close]");
    if (closer) closer.closest("dialog").close();

    const serviceBtn = event.target.closest("[data-service]");
    const serviceCard = serviceBtn ? null : event.target.closest(".svc");
    const serviceName = serviceBtn
      ? serviceBtn.dataset.service
      : serviceCard && serviceCard.querySelector("[data-service]")
        ? serviceCard.querySelector("[data-service]").dataset.service
        : "";
    if (serviceName && serviceDialog) openService(serviceName);

    const planBtn = event.target.closest("[data-plan]");
    if (planBtn) selectPlan(planBtn.dataset.plan);

    const policyBtn = event.target.closest("[data-policy]");
    if (policyBtn && policyDialog) {
      const policy = policies[policyBtn.dataset.policy];
      document.getElementById("policyTitle").textContent = policy.title;
      document.getElementById("policyBody").textContent = policy.body;
      showDialog(policyDialog);
    }

    if (event.target.closest("[data-support-open]") && supportDialog) {
      event.preventDefault();
      openSupportModal();
    }

    const locateBtn = event.target.closest("#useCurrentLocation");
    if (locateBtn) {
      event.preventDefault();
      useCurrentBookingLocation(locateBtn);
    }
  };
  const onTrackedClick = (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.indexOf("wa.me") !== -1) trackClick("whatsapp");
    else if (href.indexOf("tel:") === 0) trackClick("call");
    else if (link.classList.contains("blog-card") || href.indexOf("/blog") !== -1) trackClick("blog");
  };

  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  document.body.addEventListener("click", onBodyClick);
  document.addEventListener("click", onTrackedClick, true);

if (bookForm) {
deviceSelect.value = deviceByService[serviceSelect.value] || "Other";
serviceSelect.addEventListener("change", () => {
  deviceSelect.value = deviceByService[serviceSelect.value] || "Other";
  if (!/amc/i.test(serviceSelect.value)) {
    planInput.value = "";
    planChip.hidden = true;
  }
});

const clearPlanBtn = document.getElementById("clearPlan");
if (clearPlanBtn) {
  clearPlanBtn.addEventListener("click", () => {
    planInput.value = "";
    planChip.hidden = true;
  });
}

bookForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("custName");
  const mobile = document.getElementById("mobile");
  const area = document.getElementById("area");
  const issue = document.getElementById("issue");
  const nameValue = name.value.trim();
  const mobileValue = mobile.value.replace(/\D/g, "");
  let areaValue = area.value.trim();
  const issueValue = issue.value.trim();

  setError(name, nameValue.length < 2 ? "Please enter your name." : "");
  setError(mobile, /^[6-9]\d{9}$/.test(mobileValue) ? "" : "Enter a 10-digit mobile number.");
  setError(issue, issueValue.length < 3 ? "Tell us what's wrong in a few words." : "");
  const locationCard = document.getElementById("locationCard");
  const confirmed = document.getElementById("locationConfirmed");
  const gpsReadyUnconfirmed = locationCard
    && locationCard.classList.contains("is-ready")
    && confirmed
    && confirmed.value !== "1"
    && area.dataset.manual !== "1";
  if (gpsReadyUnconfirmed) {
        setError(area, "Tap “Confirm & continue” for the detected location.");
    locationCard.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (areaValue.length < 2) {
    setError(area, "Allow GPS, or enter your Jaipur area manually.");
  } else if (!isJaipurLocationText(areaValue) && area.dataset.jaipurOk !== "1") {
    setError(area, "");
    // Other fields can still be validated, but non-Jaipur opens Coming Soon popup.
    const otherInvalid = [name, mobile, issue].some((field) => field.closest(".field")?.classList.contains("is-invalid"));
    if (!otherInvalid) {
      openComingSoonModal(areaValue);
      return;
    }
    setError(area, "Bookings are available in Jaipur only.");
  } else {
    if (!isJaipurLocationText(areaValue) && area.dataset.jaipurOk === "1") {
      areaValue = (areaValue + ", Jaipur").slice(0, area.maxLength || 120);
      area.value = areaValue;
    }
    setError(area, "");
  }

  const invalid = bookForm.querySelector(".is-invalid");
  if (invalid) {
    invalid.querySelector("input, select, textarea").focus();
    return;
  }

  const coords = getBookingCoords();
  const lines = [
    "Hello SKYPC, I would like to book a service.",
    "",
    "Name: " + nameValue,
    "Mobile: " + mobileValue,
    "Service: " + serviceSelect.value,
    "Device: " + deviceSelect.value,
    "Location: " + areaValue
  ];
  if (coords) {
    lines.push("GPS: " + coords.lat.toFixed(6) + ", " + coords.lng.toFixed(6));
    lines.push("Maps: https://www.google.com/maps/search/?api=1&query=" + coords.lat + "," + coords.lng);
  }
  lines.push("What's wrong: " + issueValue);
  if (planInput.value) lines.push("Plan: " + planInput.value);

  const url = new URL("https://wa.me/" + PHONE);
  url.searchParams.set("text", lines.join("\n"));
  document.getElementById("waGo").href = url.toString();
  formGrid.hidden = true;
  formSuccess.hidden = false;
  saveBooking({
    id: Date.now(),
    name: nameValue,
    mobile: mobileValue,
    service: serviceSelect.value,
    device: deviceSelect.value,
    area: areaValue,
    lat: coords ? coords.lat : null,
    lng: coords ? coords.lng : null,
    issue: issueValue,
    plan: planInput.value || "",
    status: "new",
    t: Date.now()
  });
  trackClick("book");
  window.open(url.toString(), "_blank", "noopener");
});

document.getElementById("editForm").addEventListener("click", () => {
  formSuccess.hidden = true;
  formGrid.hidden = false;
});

document.getElementById("mobile").addEventListener("input", (event) => {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 10);
  setError(event.target, "");
});

["custName", "area", "issue"].forEach((id) => {
  const node = document.getElementById(id);
  if (!node) return;
  node.addEventListener("input", (event) => {
    if (id === "area") {
      event.target.dataset.manual = "1";
      event.target.dataset.jaipurOk = isJaipurLocationText(event.target.value) ? "1" : "0";
      const confirmed = document.getElementById("locationConfirmed");
      if (confirmed) confirmed.value = event.target.value.trim().length >= 2 ? "1" : "0";
    }
    setError(event.target, "");
  });
});

wireBookingLocation();

}

const dialogBook = document.getElementById("dialogBook");
if (dialogBook) {
  dialogBook.addEventListener("click", () => {
    const name = dialogTitle ? dialogTitle.textContent : "";
    if (bookForm && serviceSelect) {
      serviceSelect.value = name;
      serviceSelect.dispatchEvent(new Event("change"));
      if (serviceDialog) serviceDialog.close();
      const nameField = document.getElementById("custName");
      if (nameField) nameField.focus();
      return;
    }
    location.href = "/book?service=" + encodeURIComponent(name);
  });
}

const moreWork = document.getElementById("moreWork");
if (moreWork) moreWork.addEventListener("click", () => {
  const extras = [...document.querySelectorAll(".is-extra")];
  const willShow = extras[0].hidden;
  extras.forEach((item) => {
    item.hidden = !willShow;
  });
  moreWork.textContent = willShow ? "Show less" : "View more";
});

const subForm = document.getElementById("subForm");
if (subForm) subForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("email");
  if (!email.checkValidity()) {
    email.reportValidity();
    return;
  }
  const note = document.getElementById("subNote");
  note.hidden = false;
  note.textContent = "Your email app will open to send this request to SKYPC.";
  trackClick("newsletter");
  window.location.href = "mailto:support@skypc.in?subject=" +
    encodeURIComponent("SKYPC updates") +
    "&body=" +
    encodeURIComponent("Please add this email to updates: " + email.value.trim());
});

function wireDialogBackdropClose(...dialogs) {
  dialogs.filter(Boolean).forEach((dialog) => {
    if (dialog.dataset.backdropWired === "1") return;
    dialog.dataset.backdropWired = "1";
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
}

const navLinks = [...document.querySelectorAll(".nav a")];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      if (href === "#" + entry.target.id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

navLinks.forEach((link) => {
  const href = link.getAttribute("href") || "";
  if (!href.startsWith("#")) return;
  const section = document.querySelector(href);
  if (section) spy.observe(section);
});

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const bookBar = document.createElement("a");
  bookBar.className = "book-bar";
  bookBar.setAttribute("aria-label", "Book now");
  bookBar.innerHTML =
    '<span class="book-bar-label">Book now</span>' +
    '<span class="book-bar-go" aria-hidden="true">' +
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
    "</span>";
  const onBookPage = /\/book\/?$/.test(location.pathname);
  bookBar.href = onBookPage ? "#booking" : "/book";
  document.body.appendChild(bookBar);
  document.body.classList.add("has-book-bar");
  const bookingSection = document.getElementById("booking");
  let bookBarObserver;
  let bookingFormVisible = false;
  let bookBarScrollTimer = 0;
  let lastBookBarY = window.scrollY || 0;

  function syncBookBarVisibility() {
    if (bookingFormVisible) {
      bookBar.hidden = true;
      bookBar.classList.add("is-scroll-hidden");
      document.body.classList.remove("has-book-bar");
      return;
    }
    bookBar.hidden = false;
    document.body.classList.add("has-book-bar");
  }

  function onBookBarScroll() {
    if (bookingFormVisible) return;
    if (window.matchMedia && !window.matchMedia("(max-width: 900px)").matches) {
      bookBar.classList.remove("is-scroll-hidden");
      return;
    }
    const y = window.scrollY || 0;
    if (Math.abs(y - lastBookBarY) < 2) return;
    lastBookBarY = y;
    bookBar.classList.add("is-scroll-hidden");
    window.clearTimeout(bookBarScrollTimer);
    bookBarScrollTimer = window.setTimeout(() => {
      if (!bookingFormVisible) bookBar.classList.remove("is-scroll-hidden");
    }, 160);
  }

  window.addEventListener("scroll", onBookBarScroll, { passive: true });

  if (onBookPage && bookingSection) {
    bookBarObserver = new IntersectionObserver((entries) => {
      bookingFormVisible = entries.some((entry) => entry.isIntersecting);
      syncBookBarVisibility();
      if (!bookingFormVisible) bookBar.classList.remove("is-scroll-hidden");
    }, { threshold: 0.25 });
    bookBarObserver.observe(bookingSection);
  }

  trackView();
  applyDesk();
  bindServiceRail();
  hydrateComingSoonPlace();
  const stopHeroSlider = initHeroSlider();
  const stopHeaderSearch = initHeaderSearch();
  let stopFaqsHelp = function () {};
  if (document.querySelector(".help-page")) {
    import("./faqs-help.js").then((mod) => {
      stopFaqsHelp = mod.initFaqsHelp() || function () {};
    });
  }
  const params = new URLSearchParams(location.search);
  const requestedService = params.get("service");
  const requestedPlan = params.get("plan");
  if (requestedService && serviceSelect) {
    const match = Array.prototype.find.call(serviceSelect.options, (option) => option.value === requestedService);
    if (match) {
      serviceSelect.value = requestedService;
      serviceSelect.dispatchEvent(new Event("change"));
    }
  }
  if (requestedPlan && bookForm) selectPlan(requestedPlan);
  placeVisitor();
  window.addEventListener("storage", applyDesk);
  return function () {
    window.removeEventListener("storage", applyDesk);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("keydown", onKey);
    document.body.removeEventListener("click", onBodyClick);
    document.removeEventListener("click", onTrackedClick, true);
    if (spy) spy.disconnect();
    if (bookBarObserver) bookBarObserver.disconnect();
    window.clearTimeout(bookBarScrollTimer);
    window.removeEventListener("scroll", onBookBarScroll);
    bookBar.remove();
    document.body.classList.remove("has-book-bar");
    stopServiceRail();
    stopHeroSlider();
    stopHeaderSearch();
    stopFaqsHelp();
  };
}

const STATS_KEY = "skypc-stats";
const FAQ_KEY = "skypc-faqs";
const MARKET_KEY = "skypc-market";
const COVER_KEY = "skypc-covers";
const BOOK_KEY = "skypc-bookings";
const PAGE_KEY = "skypc-page";
let originalTitle = "";
let originalDescription = "";

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    return;
  }
}

function emptyStats() {
  return { views: 0, clicks: {}, pages: {}, days: {}, recent: [] };
}

function pagePath() {
  let path = location.pathname || "/";
  if (path.endsWith("/index.html")) path = path.slice(0, -"index.html".length);
  if (path === "") path = "/";
  return path;
}

function remember(kind, path) {
  const stats = readStore(STATS_KEY, emptyStats());
  const day = new Date().toISOString().slice(0, 10);
  stats.views = stats.views || 0;
  stats.clicks = stats.clicks || {};
  stats.pages = stats.pages || {};
  stats.days = stats.days || {};
  stats.recent = stats.recent || [];
  if (kind === "view") {
    stats.views += 1;
    stats.pages[path] = (stats.pages[path] || 0) + 1;
    stats.days[day] = (stats.days[day] || 0) + 1;
  } else {
    stats.clicks[kind] = (stats.clicks[kind] || 0) + 1;
  }
  stats.recent.unshift({ t: Date.now(), kind: kind, path: path || "" });
  stats.recent = stats.recent.slice(0, 12);
  writeStore(STATS_KEY, stats);
}

function saveBooking(entry) {
  const list = readStore(BOOK_KEY, []);
  const rows = Array.isArray(list) ? list : [];
  rows.unshift(entry);
  writeStore(BOOK_KEY, rows.slice(0, 40));
  const payload = {
    name: entry.name,
    mobile: entry.mobile,
    service: entry.service,
    device: entry.device,
    area: entry.area,
    issue: entry.issue,
    plan: entry.plan
  };
  if (Number.isFinite(Number(entry.lat)) && Number.isFinite(Number(entry.lng))) {
    payload.lat = Number(entry.lat);
    payload.lng = Number(entry.lng);
  }
  fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

function trackClick(kind) {
  if (location.pathname.indexOf("/admin") !== -1) return;
  remember(kind, pagePath());
}

function trackView() {
  if (location.pathname.indexOf("/admin") !== -1) return;
  remember("view", pagePath());
}

function applyFaqs() {
  if (/\/faqs(?:\/|$)/i.test(location.pathname) || /faqs[/\\]index\.html$/i.test(location.pathname)) return;
  const saved = readStore(FAQ_KEY, null);
  const list = document.querySelector(".faq-list");
  if (!saved || !list) return;
  list.replaceChildren();
  saved.forEach((item) => {
    const details = document.createElement("details");
    details.className = "faq";
    const summary = document.createElement("summary");
    summary.append(document.createTextNode(item.q + " "));
    const plus = document.createElement("span");
    plus.className = "plus";
    plus.setAttribute("aria-hidden", "true");
    summary.append(plus);
    const answer = document.createElement("p");
    answer.textContent = item.a;
    details.append(summary, answer);
    list.append(details);
  });
  document.querySelectorAll('script[type="application/ld+json"]').forEach((node) => {
    if (node.textContent.indexOf("FAQPage") === -1) return;
    const data = JSON.parse(node.textContent);
    data.mainEntity = saved.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a }
    }));
    node.textContent = JSON.stringify(data);
  });
}

function applyCovers() {
  const covers = readStore(COVER_KEY, null);
  if (!covers) return;
  document.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src") || "";
    Object.keys(covers).forEach((file) => {
      if (covers[file] && src.indexOf(file) !== -1) img.src = covers[file];
    });
  });
}

function phoneDigits(display) {
  let digits = String(display || "").replace(/\D/g, "");
  if (digits.length === 10) digits = "91" + digits;
  return digits.length >= 11 ? digits : "919024683436";
}

function svgUse(href) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", href);
  svg.append(use);
  return svg;
}

function renderChecks(items) {
  const list = document.getElementById("heroChecks");
  if (!list) return;
  list.replaceChildren();
  items.forEach((item) => {
    if (!item.text) return;
    const li = document.createElement("li");
    const ico = document.createElement("span");
    ico.className = "check-ico";
    ico.setAttribute("aria-hidden", "true");
    ico.append(svgUse("#i-check"));
    const label = document.createElement("span");
    label.textContent = item.text;
    li.append(ico, label);
    list.append(li);
  });
}

function serviceIcon(title, index) {
  const name = String(title || "").toLowerCase();
  if (name.indexOf("apple") !== -1 || name.indexOf("mac") !== -1 || name.indexOf("laptop") !== -1) return "#i-laptop";
  if (name.indexOf("print") !== -1) return "#i-printer";
  if (name.indexOf("cctv") !== -1 || name.indexOf("camera") !== -1) return "#i-cctv";
  if (name.indexOf("wifi") !== -1 || name.indexOf("wi-fi") !== -1 || name.indexOf("network") !== -1) return "#i-wifi";
  if (name.indexOf("amc") !== -1) return "#i-shield";
  if (name.indexOf("computer") !== -1 || name.indexOf("desktop") !== -1 || name.indexOf("custom pc") !== -1) return "#i-desktop";
  const fallback = ["#i-desktop", "#i-laptop", "#i-printer", "#i-cctv", "#i-wifi", "#i-shield", "#i-tool"];
  return fallback[index % fallback.length];
}

function servicePhoto(title) {
  const name = String(title || "").toLowerCase();
  if (name.indexOf("apple") !== -1 || name.indexOf("mac") !== -1) return "images/cat-macbook.jpg";
  if (name.indexOf("laptop") !== -1) return "images/cat-laptop.jpg";
  if (name.indexOf("print") !== -1) return "images/cat-printer.jpg";
  if (name.indexOf("cctv") !== -1 || name.indexOf("camera") !== -1) return "images/cat-cctv.jpg";
  if (name.indexOf("wifi") !== -1 || name.indexOf("wi-fi") !== -1 || name.indexOf("network") !== -1) return "images/slow-wifi.jpg";
  if (name.indexOf("amc") !== -1) return "images/computer-amc.jpg";
  if (name.indexOf("custom pc") !== -1 || name.indexOf("computer") !== -1 || name.indexOf("desktop") !== -1) return "images/cat-pc.jpg";
  return "images/cat-laptop.jpg";
}

function mediaUrl(path) {
  const clean = String(path || "").replace(/^\.\//, "").replace(/^\//, "");
  return "/" + clean;
}

const searchHints = [
  "laptop repair",
  "MacBook",
  "CCTV",
  "printer",
  "Wi-Fi",
  "PC build",
  "AMC"
];

const serviceSearchMeta = {
  "Computer Services": "computer desktop pc slow virus ram ssd upgrade diagnosis",
  "Laptop Services": "laptop screen battery heating repair doorstep",
  "Apple Services": "apple mac macbook imac",
  "Printer Services": "printer print ink jam wifi share",
  "CCTV Services": "cctv camera security install shop home",
  "Wifi Services": "wifi wi-fi router network signal internet",
  "AMC Services": "amc maintenance yearly support contract office",
  "Custom PC Build": "custom pc build gaming editing assemble"
};

function ensureHeaderSearch() {
  const inner = document.querySelector(".header-inner");
  if (!inner) return null;
  let root = inner.querySelector("[data-header-search]");
  if (root) return root;

  root = document.createElement("div");
  root.className = "header-search";
  root.dataset.headerSearch = "";
  root.innerHTML =
    '<label class="header-search-field" for="headerSearch">' +
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input id="headerSearch" type="search" name="q" placeholder="Search for services" autocomplete="off" enterkeyhint="search" aria-autocomplete="list" aria-controls="headerSearchResults" aria-expanded="false">' +
    "</label>" +
    '<div class="header-search-results" id="headerSearchResults" role="listbox" hidden></div>';

  const nav = inner.querySelector(".nav");
  if (nav) inner.insertBefore(root, nav);
  else {
    const actions = inner.querySelector(".header-actions");
    if (actions) inner.insertBefore(root, actions);
    else inner.appendChild(root);
  }
  return root;
}

function closeHeaderSearch() {
  const root = document.querySelector("[data-header-search]");
  if (!root) return;
  const input = root.querySelector("input");
  const results = root.querySelector(".header-search-results");
  root.classList.remove("is-open");
  if (results) {
    results.hidden = true;
    results.innerHTML = "";
  }
  if (input) input.setAttribute("aria-expanded", "false");
}

function pickServiceFromSearch(name) {
  if (!name) return;
  if (typeof openService === "function" && serviceDialog) {
    openService(name);
    return;
  }
  location.href = "/book?service=" + encodeURIComponent(name);
}

function serviceImage(name) {
  const fromCms = services[name] && services[name].imageUrl;
  if (fromCms) return mediaUrl(fromCms);
  return mediaUrl(servicePhoto(name));
}

function filterServices(query) {
  const q = String(query || "").trim().toLowerCase();
  const names = Object.keys(services);
  if (!q) {
    return names.slice(0, 6).map((name) => ({
      name,
      text: services[name].text,
      photo: serviceImage(name)
    }));
  }
  const scored = names.map((name) => {
    const hay = (
      name + " " +
      (services[name].text || "") + " " +
      (serviceSearchMeta[name] || "")
    ).toLowerCase();
    let score = 0;
    if (name.toLowerCase().indexOf(q) === 0) score += 40;
    if (name.toLowerCase().indexOf(q) !== -1) score += 24;
    q.split(/\s+/).forEach((part) => {
      if (part && hay.indexOf(part) !== -1) score += 12;
    });
    return { name, text: services[name].text, photo: serviceImage(name), score };
  }).filter((item) => item.score > 0);
  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return scored.slice(0, 7);
}

function initHeaderSearch() {
  const root = ensureHeaderSearch();
  if (!root) return function () {};
  const input = root.querySelector("input");
  const results = root.querySelector(".header-search-results");
  const field = root.querySelector(".header-search-field");
  if (!input || !results) return function () {};

  let active = -1;
  let hintTimer = 0;
  let hintIndex = 0;
  let items = [];

  const setHint = () => {
    if (document.activeElement === input || input.value) return;
    hintIndex = (hintIndex + 1) % searchHints.length;
    input.placeholder = "Search for '" + searchHints[hintIndex] + "'";
  };
  input.placeholder = "Search for '" + searchHints[0] + "'";
  hintTimer = window.setInterval(setHint, 3200);

  const render = (query, open) => {
    items = filterServices(query);
    active = items.length ? 0 : -1;
    if (!open && !String(query || "").trim() && document.activeElement !== input) {
      closeHeaderSearch();
      return;
    }
    if (!items.length) {
      results.innerHTML = '<div class="header-search-empty">No matching service. Try laptop, CCTV, printer or AMC.</div>';
    } else {
      results.innerHTML = items.map((item, index) => (
        '<button class="header-search-item' + (index === active ? " is-active" : "") + '" type="button" role="option" data-service-pick="' +
        item.name.replace(/"/g, "&quot;") + '" aria-selected="' + (index === active ? "true" : "false") + '">' +
          '<img class="header-search-thumb" src="' + item.photo + '" alt="" width="44" height="44" loading="lazy">' +
          '<span class="header-search-copy"><strong>' + item.name + "</strong><small>" + item.text + "</small></span>" +
        "</button>"
      )).join("");
    }
    results.hidden = false;
    root.classList.add("is-open");
    input.setAttribute("aria-expanded", "true");
  };

  const moveActive = (delta) => {
    if (!items.length || results.hidden) return;
    active = (active + delta + items.length) % items.length;
    [...results.querySelectorAll(".header-search-item")].forEach((btn, index) => {
      const on = index === active;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
      if (on) btn.scrollIntoView({ block: "nearest" });
    });
  };

  const choose = (name) => {
    input.value = "";
    input.placeholder = "Search for services";
    closeHeaderSearch();
    pickServiceFromSearch(name);
  };

  const onInput = () => render(input.value, true);
  const onFocus = () => render(input.value, true);
  const onKeydown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.hidden) render(input.value, true);
      else moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      if (!results.hidden && active >= 0 && items[active]) {
        event.preventDefault();
        choose(items[active].name);
      }
    } else if (event.key === "Escape") {
      closeHeaderSearch();
      input.blur();
    }
  };
  const onResultsClick = (event) => {
    const btn = event.target.closest("[data-service-pick]");
    if (!btn) return;
    choose(btn.getAttribute("data-service-pick"));
  };
  const onDocPointer = (event) => {
    if (!root.contains(event.target)) closeHeaderSearch();
  };
  const onFieldClick = () => input.focus();

  input.addEventListener("input", onInput);
  input.addEventListener("focus", onFocus);
  input.addEventListener("keydown", onKeydown);
  results.addEventListener("click", onResultsClick);
  field.addEventListener("click", onFieldClick);
  document.addEventListener("pointerdown", onDocPointer);

  return function () {
    if (hintTimer) clearInterval(hintTimer);
    input.removeEventListener("input", onInput);
    input.removeEventListener("focus", onFocus);
    input.removeEventListener("keydown", onKeydown);
    results.removeEventListener("click", onResultsClick);
    field.removeEventListener("click", onFieldClick);
    document.removeEventListener("pointerdown", onDocPointer);
    closeHeaderSearch();
  };
}

let serviceMotion = 0;
let serviceHold = false;
let serviceHoldTimer = 0;

function stopServiceRail() {
  if (serviceMotion) cancelAnimationFrame(serviceMotion);
  serviceMotion = 0;
  if (serviceHoldTimer) clearTimeout(serviceHoldTimer);
  serviceHoldTimer = 0;
}

function holdServiceRail(ms) {
  serviceHold = true;
  if (serviceHoldTimer) clearTimeout(serviceHoldTimer);
  serviceHoldTimer = setTimeout(() => {
    serviceHold = false;
    serviceHoldTimer = 0;
  }, ms);
}

function ensureServiceLoop(grid) {
  if (!grid || grid.dataset.looped === "1") return;
  const cards = [...grid.querySelectorAll(".svc:not([data-clone='1'])")];
  if (cards.length < 2) return;
  cards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.dataset.clone = "1";
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("[data-service]").forEach((btn) => {
      btn.dataset.service = card.querySelector("[data-service]")?.dataset.service || btn.dataset.service;
    });
    grid.appendChild(clone);
  });
  grid.dataset.looped = "1";
}

function serviceLoopWidth(grid) {
  const originals = [...grid.querySelectorAll(".svc:not([data-clone='1'])")];
  if (!originals.length) return 0;
  const first = originals[0].offsetLeft;
  const last = originals[originals.length - 1];
  return last.offsetLeft + last.offsetWidth - first + 14;
}

function initHeroSlider() {
  const root = document.querySelector("[data-hero-slider]");
  if (!root) return function () {};
  const slides = [...root.querySelectorAll(".hero-slide")];
  const dots = [...root.querySelectorAll(".hero-slider-dots button")];
  if (slides.length < 2) return function () {};

  let index = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
  let timer = 0;
  let paused = false;

  const show = (next) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === index;
      slide.classList.toggle("is-active", on);
      slide.setAttribute("aria-hidden", on ? "false" : "true");
    });
    dots.forEach((dot, i) => {
      const on = i === index;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-selected", on ? "true" : "false");
    });
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = 0;
  };

  const start = () => {
    stop();
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = window.setInterval(() => show(index + 1), 5200);
  };

  const onDotClick = (event) => {
    const btn = event.target.closest("button[data-slide]");
    if (!btn) return;
    show(Number(btn.dataset.slide) || 0);
    start();
  };

  const onEnter = () => {
    paused = true;
    stop();
  };
  const onLeave = () => {
    paused = false;
    start();
  };

  root.addEventListener("click", onDotClick);
  root.addEventListener("mouseenter", onEnter);
  root.addEventListener("mouseleave", onLeave);
  root.addEventListener("focusin", onEnter);
  root.addEventListener("focusout", onLeave);
  show(index);
  start();

  return function () {
    stop();
    root.removeEventListener("click", onDotClick);
    root.removeEventListener("mouseenter", onEnter);
    root.removeEventListener("mouseleave", onLeave);
    root.removeEventListener("focusin", onEnter);
    root.removeEventListener("focusout", onLeave);
  };
}

function startServiceRail() {
  const grid = document.getElementById("serviceGrid");
  if (!grid || !document.querySelector(".service-rail") || serviceMotion) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ensureServiceLoop(grid);
  const tick = () => {
    if (!grid.isConnected) {
      stopServiceRail();
      return;
    }
    const loop = serviceLoopWidth(grid);
    if (loop > 12 && !serviceHold) {
      grid.scrollLeft += 0.75;
      if (grid.scrollLeft >= loop) grid.scrollLeft -= loop;
    }
    serviceMotion = requestAnimationFrame(tick);
  };
  serviceMotion = requestAnimationFrame(tick);
}

function bindServiceRail() {
  const rail = document.querySelector(".service-rail");
  if (!rail) return;
  if (rail.dataset.bound !== "1") {
    rail.dataset.bound = "1";
    rail.addEventListener("pointerenter", () => { serviceHold = true; });
    rail.addEventListener("pointerleave", () => { serviceHold = false; });
    rail.addEventListener("pointerdown", () => holdServiceRail(1400));
  }
  startServiceRail();
}

function renderServices(items) {
  const grid = document.getElementById("serviceGrid");
  const footer = document.getElementById("footerServices");
  if (grid) {
    stopServiceRail();
    grid.replaceChildren();
    delete grid.dataset.looped;
    items.forEach((item, index) => {
      if (!item.title) return;
      const article = document.createElement("article");
      article.className = "svc";
      const icon = document.createElement("span");
      icon.className = "svc-icon";
      const photo = document.createElement("img");
      photo.src = servicePhoto(item.title);
      photo.width = 160;
      photo.height = 160;
      photo.alt = "";
      photo.loading = "lazy";
      icon.append(photo);
      const heading = document.createElement("h3");
      heading.textContent = item.title;
      const text = document.createElement("p");
      text.textContent = item.text || "";
      const button = document.createElement("button");
      button.className = "linkish";
      button.type = "button";
      button.dataset.service = item.title;
      button.append(document.createTextNode("View details "), svgUse("#i-arrow"));
      article.append(icon, heading, text, button);
      grid.append(article);
    });
    startServiceRail();
  }
  if (footer) {
    footer.replaceChildren();
    items.forEach((item) => {
      if (!item.title) return;
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.className = "link";
      button.type = "button";
      button.dataset.service = item.title;
      button.textContent = item.title;
      li.append(button);
      footer.append(li);
    });
  }
  const select = document.getElementById("service");
  if (select) {
    const current = select.value;
    select.replaceChildren();
    items.forEach((item) => {
      if (!item.title) return;
      const option = document.createElement("option");
      option.value = item.title;
      option.textContent = item.title;
      select.append(option);
    });
    const still = Array.prototype.some.call(select.options, (option) => option.value === current);
    select.value = still ? current : select.options[0].value;
  }
}

function renderPlans(items) {
  const grid = document.getElementById("planGrid");
  if (!grid) return;
  grid.replaceChildren();
  items.forEach((item) => {
    if (!item.name) return;
    const article = document.createElement("article");
    article.className = "plan" + (item.featured ? " plan-featured" : "");
    const pop = document.createElement("div");
    pop.className = "pop-row";
    if (item.featured) {
      const badge = document.createElement("p");
      badge.className = "pop";
      badge.textContent = "Most popular";
      pop.append(badge);
    }
    const heading = document.createElement("h3");
    heading.textContent = item.name;
    const price = document.createElement("p");
    price.className = "price";
    price.append(document.createTextNode(item.price || ""));
    if (/\d/.test(item.price || "")) {
      const period = document.createElement("small");
      period.textContent = " / year";
      price.append(period);
    }
    const list = document.createElement("ul");
    [item.a, item.b].forEach((line) => {
      if (!line) return;
      const li = document.createElement("li");
      li.append(svgUse("#i-check"), document.createTextNode(" " + line));
      list.append(li);
    });
    const button = document.createElement("button");
    button.className = "btn " + (item.featured ? "btn-white" : "btn-primary");
    button.type = "button";
    button.dataset.plan = item.name;
    button.textContent = "Choose plan";
    article.append(pop, heading, price, list, button);
    grid.append(article);
  });
}

function renderSteps(items) {
  const list = document.getElementById("stepList");
  if (!list) return;
  list.replaceChildren();
  items.forEach((item, index) => {
    if (!item.title) return;
    const li = document.createElement("li");
    const num = document.createElement("span");
    num.className = "num";
    num.textContent = String(index + 1);
    const heading = document.createElement("h3");
    heading.textContent = item.title;
    const text = document.createElement("p");
    text.textContent = item.text || "";
    li.append(num, heading, text);
    list.append(li);
  });
}

function renderPoints(items) {
  const list = document.getElementById("whyList");
  if (!list) return;
  list.replaceChildren();
  items.forEach((item) => {
    if (!item.title) return;
    const li = document.createElement("li");
    const icon = document.createElement("span");
    icon.className = "why-ico";
    icon.append(svgUse("#i-check"));
    const copy = document.createElement("span");
    const strong = document.createElement("strong");
    strong.textContent = item.title;
    const small = document.createElement("small");
    small.textContent = item.text || "";
    copy.append(strong, small);
    li.append(icon, copy);
    list.append(li);
  });
}

function renderReviews() {
  /* Brand trust panel is static markup — reviews no longer replace it. */
}

function cleanPlace(text) {
  return String(text || "").replace(/\s+(Tehsil|District|Division)$/i, "").trim();
}

function isJaipurLocationText(text) {
  return /\bjaipur\b/i.test(String(text || ""));
}

function openComingSoonModal(place) {
  const dialog = document.getElementById("comingSoonDialog");
  const text = document.getElementById("comingSoonText");
  const label = String(place || "").trim();
  if (text) {
    text.textContent = label && label.toLowerCase() !== "outside jaipur"
      ? ("We detected “" + label + "”. SKYPC doorstep booking is live in Jaipur only right now. Other cities are coming soon.")
      : "SKYPC doorstep booking is live in Jaipur only right now. Other cities are coming soon.";
  }
  if (dialog) {
    showDialog(dialog);
    return;
  }
  const url = new URL("/coming-soon", window.location.origin);
  if (label && label.toLowerCase() !== "outside jaipur") {
    url.searchParams.set("place", label.slice(0, 80));
  }
  window.location.href = url.pathname + url.search;
}

function goToComingSoon(place) {
  openComingSoonModal(place);
}

function wireComingSoonModal() {
  const dialog = document.getElementById("comingSoonDialog");
  if (!dialog || dialog.dataset.wired === "1") return;
  dialog.dataset.wired = "1";
  const jaipurBtn = document.getElementById("comingSoonJaipurBtn");
  if (jaipurBtn) {
    jaipurBtn.addEventListener("click", () => {
      dialog.close();
      const area = document.getElementById("area");
      if (area) {
        area.value = "";
        area.dataset.jaipurOk = "0";
        area.dataset.manual = "0";
        setError(area, "");
        setLocationStatus("Tap Detect current location, or enter area manually.", false);
        useCurrentBookingLocation();
      }
    });
  }
}

function hydrateComingSoonPlace() {
  const node = document.getElementById("detectedPlace");
  if (!node) return;
  try {
    const place = new URLSearchParams(window.location.search).get("place");
    const label = String(place || "").trim();
    if (!label) return;
    node.hidden = false;
    node.textContent = " We detected: " + label + ".";
  } catch (error) {}
}

function isJaipurCoords(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  // Wider Jaipur metro box so GPS drift still counts as local.
  return latitude >= 26.65 && latitude <= 27.2 && longitude >= 75.45 && longitude <= 76.25;
}

function isJaipurAddress(address) {
  if (!address) return false;
  const blob = [
    address.city,
    address.town,
    address.county,
    address.state_district,
    address.suburb,
    address.neighbourhood,
    address.municipality,
    address.state
  ].filter(Boolean).join(" ");
  return isJaipurLocationText(blob);
}

function placeLabel(address) {
  if (!address) return "";
  const area = address.neighbourhood || address.suburb || address.quarter || address.city_district || address.residential || address.hamlet || address.village;
  const city = address.state_district || address.town || address.city || address.county;
  const parts = [];
  [area, city].forEach((part) => {
    const text = cleanPlace(part);
    if (!text || /municipal|corporation/i.test(text)) return;
    if (parts.some((item) => item.toLowerCase() === text.toLowerCase())) return;
    parts.push(text);
  });
  if (!parts.length) {
    const state = cleanPlace(address.state);
    if (state) parts.push(state);
  }
  if (parts.length && !parts.some((part) => isJaipurLocationText(part))) {
    parts.push("Jaipur");
  }
  return parts.join(", ");
}

function shortPlaceLabel(label) {
  const full = String(label || "").trim();
  if (!full) return "Jaipur";
  const first = full.split(",")[0].trim();
  return (first || full).slice(0, 16);
}

function setLocationStatus(message, isError) {
  const status = document.getElementById("locationStatus");
  if (!status) return;
  if (!message) {
    status.hidden = true;
    status.textContent = "";
    status.classList.remove("is-error");
    return;
  }
  status.hidden = false;
  status.textContent = message;
  status.classList.toggle("is-error", Boolean(isError));
}

function getBookingCoords() {
  const latEl = document.getElementById("bookingLat");
  const lngEl = document.getElementById("bookingLng");
  const lat = Number(latEl && latEl.value);
  const lng = Number(lngEl && lngEl.value);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function setBookingCoords(lat, lng) {
  const latInput = document.getElementById("bookingLat");
  const lngInput = document.getElementById("bookingLng");
  if (latInput) latInput.value = Number.isFinite(Number(lat)) ? String(lat) : "";
  if (lngInput) lngInput.value = Number.isFinite(Number(lng)) ? String(lng) : "";
}

function clearBookingCoords() {
  setBookingCoords("", "");
  const confirmed = document.getElementById("locationConfirmed");
  if (confirmed) confirmed.value = "0";
  setLocationCardState("idle");
}

function setLocationCardState(state, options) {
  const opts = options || {};
  const card = document.getElementById("locationCard");
  const kicker = document.getElementById("locationCardKicker");
  const address = document.getElementById("locationConfirmAddress");
  const coords = document.getElementById("locationConfirmCoords");
  const map = document.getElementById("locationConfirmMap");
  const detectBtn = document.getElementById("useCurrentLocation");
  const confirmBtn = document.getElementById("confirmLocationBtn");
  const detectLabel = document.getElementById("useCurrentLocationLabel");
  if (!card) return;

  card.classList.remove("is-loading", "is-ready", "is-confirmed");
  if (state === "loading") card.classList.add("is-loading");
  if (state === "ready") card.classList.add("is-ready");
  if (state === "confirmed") card.classList.add("is-confirmed");

  if (kicker) {
    kicker.textContent = state === "loading"
      ? "Detecting"
      : state === "ready"
        ? "Address found"
        : state === "confirmed"
          ? "Selected location"
          : "Current location";
  }
  if (address && opts.label) address.textContent = opts.label;
  if (address && state === "idle" && !opts.label) {
    address.textContent = "Tap to detect your Jaipur address";
  }
  if (coords) {
    if (opts.lat != null && opts.lng != null && Number.isFinite(Number(opts.lat)) && Number.isFinite(Number(opts.lng))) {
      coords.hidden = false;
      coords.textContent = Number(opts.lat).toFixed(5) + ", " + Number(opts.lng).toFixed(5);
    } else if (state === "idle" || state === "loading") {
      coords.hidden = true;
      coords.textContent = "";
    }
  }
  if (map) {
    if (opts.href) {
      map.href = opts.href;
      map.hidden = false;
    } else if (state === "idle" || state === "loading") {
      map.hidden = true;
    }
  }
  if (detectBtn) {
    // Hide while detecting/confirming to keep the form short.
    detectBtn.hidden = state === "ready" || state === "loading";
    detectBtn.disabled = state === "loading";
  }
  if (detectLabel) {
    detectLabel.textContent = state === "loading"
      ? "Detecting…"
      : state === "confirmed"
        ? "Update location"
        : "Use current location";
  }
  if (confirmBtn) {
    confirmBtn.hidden = state !== "ready";
    confirmBtn.textContent = "Confirm location";
  }
}

function showLocationConfirm(label, lat, lng, href) {
  const area = document.getElementById("area");
  if (area && label) {
    area.value = String(label).slice(0, area.maxLength || 120);
    area.dataset.manual = "0";
    area.dataset.jaipurOk = "1";
    setError(area, "");
  }
  const confirmed = document.getElementById("locationConfirmed");
  if (confirmed) confirmed.value = "0";
  setLocationCardState("ready", { label: label || "Jaipur", lat, lng, href });
}

function confirmDetectedLocation() {
  const area = document.getElementById("area");
  const address = document.getElementById("locationConfirmAddress");
  const confirmed = document.getElementById("locationConfirmed");
  const label = ((address && address.textContent) || (area && area.value) || "").trim();
  if (area && label) {
    area.value = label.slice(0, area.maxLength || 120);
    area.dataset.manual = "0";
    area.dataset.jaipurOk = isJaipurLocationText(label) || area.dataset.jaipurOk === "1" ? "1" : "0";
    setError(area, "");
  }
  if (confirmed) confirmed.value = "1";
  const coords = getBookingCoords();
  setLocationCardState("confirmed", {
    label: label || "Jaipur",
    lat: coords && coords.lat,
    lng: coords && coords.lng,
    href: coords
      ? ("https://www.google.com/maps/search/?api=1&query=" + coords.lat + "," + coords.lng)
      : undefined
  });
  setLocationStatus("", false);
}

function openManualLocation() {
  const field = document.getElementById("locationField") || document.querySelector(".location-field");
  const panel = document.getElementById("locationManualPanel");
  const toggle = document.getElementById("toggleManualLocation");
  if (field) field.classList.add("is-manual");
  if (panel) panel.hidden = false;
  if (toggle) toggle.textContent = "Hide manual search";
  const area = document.getElementById("area");
  if (area) area.focus();
}

function closeManualLocation() {
  const field = document.getElementById("locationField") || document.querySelector(".location-field");
  const panel = document.getElementById("locationManualPanel");
  const toggle = document.getElementById("toggleManualLocation");
  if (field) field.classList.remove("is-manual");
  if (panel) panel.hidden = true;
  if (toggle) toggle.textContent = "Enter area manually";
}

function readGeoPermission() {
  if (!navigator.permissions || !navigator.permissions.query) {
    return Promise.resolve("unknown");
  }
  return navigator.permissions.query({ name: "geolocation" })
    .then((status) => (status && status.state) || "unknown")
    .catch(() => "unknown");
}

function wireBookingLocation() {
  const field = document.getElementById("locationField") || document.querySelector(".location-field");
  if (!field || field.dataset.modeWired === "1") return;
  field.dataset.modeWired = "1";

  const detectBtn = document.getElementById("useCurrentLocation");
  if (detectBtn) {
    detectBtn.addEventListener("click", () => useCurrentBookingLocation(detectBtn));
  }
  const confirmBtn = document.getElementById("confirmLocationBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", confirmDetectedLocation);
  }
  const toggle = document.getElementById("toggleManualLocation");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const panel = document.getElementById("locationManualPanel");
      if (panel && panel.hidden) openManualLocation();
      else closeManualLocation();
    });
  }

  setLocationCardState("idle", { label: "Detecting your Jaipur address…" });
  // Auto GPS when already allowed. If browser needs a tap, button stays ready.
  readGeoPermission().then((state) => {
    if (state === "denied") {
      setLocationCardState("idle", { label: "Location is blocked in browser" });
      setLocationStatus("Allow Location for this site, then tap Detect — or enter manually.", true);
      return;
    }
    useCurrentBookingLocation(detectBtn, { auto: true });
  });
}

function setVisitorPlace(label, href, options) {
  const opts = options || {};
  const full = String(label || "").trim() || "Jaipur";
  const short = shortPlaceLabel(full);
  document.querySelectorAll("a.visitor-place").forEach((link) => {
    const spot = link.querySelector(".visitor-spot");
    if (spot) spot.textContent = short;
    if (href) link.href = href;
    link.title = full;
    link.setAttribute("aria-label", "Location: " + full);
  });
  const area = document.getElementById("area");
  if (!area || !full || full === "Your location") return;
  if (!opts.force && area.dataset.manual === "1") return;
  area.value = full.slice(0, area.maxLength || 120);
  if (opts.force) {
    area.dataset.manual = "0";
    area.dataset.jaipurOk = opts.jaipurOk ? "1" : "0";
    setError(area, opts.jaipurOk ? "" : "Bookings are available in Jaipur only.");
  } else if (opts.jaipurOk) {
    area.dataset.jaipurOk = "1";
  }
}

function readVisitorPlace(lat, lng, options) {
  const opts = options || {};
  const href = "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng;
  const url = "/api/geo/reverse?lat=" + encodeURIComponent(String(lat)) + "&lng=" + encodeURIComponent(String(lng));
  const inBounds = isJaipurCoords(lat, lng);
  if (opts.force) setBookingCoords(lat, lng);
  return fetch(url, { headers: { Accept: "application/json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      const address = data && data.address ? data.address : null;
      let label = address ? placeLabel(address) : "";
      if (!label && data && data.displayName) {
        label = String(data.displayName).split(",").slice(0, 3).join(",").trim();
      }
      const jaipurOk = inBounds || isJaipurAddress(address) || isJaipurLocationText(label);
      if (jaipurOk && label && !isJaipurLocationText(label)) label += ", Jaipur";
      if (!label && jaipurOk) label = "Jaipur";

      if (!jaipurOk && opts.force) {
        clearBookingCoords();
        goToComingSoon(label || "Outside Jaipur");
        return { ok: false, label, lat, lng };
      }

      if (document.querySelector("a.visitor-place") || opts.force) {
        setVisitorPlace(label || (jaipurOk ? "Jaipur" : ""), href, {
          force: Boolean(opts.force),
          jaipurOk
        });
      }
      if (opts.force && jaipurOk) {
        showLocationConfirm(label || "Jaipur", lat, lng, href);
        setLocationStatus("Location found — tap Use this location.", false);
      }
      return { ok: jaipurOk, label, lat, lng };
    })
    .catch(() => {
      if (opts.force) {
        if (inBounds) {
          setVisitorPlace("Jaipur", href, { force: true, jaipurOk: true });
          showLocationConfirm("Jaipur", lat, lng, href);
          setLocationStatus("Approximate location found — tap Use this location.", false);
          return { ok: true, label: "Jaipur", lat, lng };
        }
        clearBookingCoords();
        setLocationCardState("idle", { label: "Couldn’t read address. Try again or enter manually." });
        setLocationStatus("Couldn’t read address. Try Detect again, or enter manually.", true);
        openManualLocation();
        return { ok: false, label: "", lat, lng };
      }
      if (document.querySelector("a.visitor-place")) setVisitorPlace(inBounds ? "Jaipur" : "Jaipur", href);
      return { ok: inBounds, label: "Jaipur", lat, lng };
    });
}

function placeVisitor() {
  // Booking page has its own GPS flow — don't race it.
  if (document.getElementById("locationField")) return;
  if (!document.querySelector("a.visitor-place") || !navigator.geolocation) return;
  const ask = (accurate) => {
    navigator.geolocation.getCurrentPosition((position) => {
      readVisitorPlace(position.coords.latitude, position.coords.longitude, { force: false });
    }, () => {
      if (accurate) ask(false);
    }, { enableHighAccuracy: accurate, timeout: accurate ? 12000 : 8000, maximumAge: 60000 });
  };
  ask(true);
}

let bookingGeoBusy = false;

function useCurrentBookingLocation(button, options) {
  const opts = options || {};
  const area = document.getElementById("area");
  if (!area) return;
  if (bookingGeoBusy) return;

  if (!window.isSecureContext) {
    setLocationCardState("idle", { label: "Open skypc.vercel.app (HTTPS) for GPS" });
    setLocationStatus("GPS needs HTTPS. Enter area manually if needed.", true);
    return;
  }
  if (!navigator.geolocation) {
    setLocationCardState("idle", { label: "GPS not supported on this browser" });
    setLocationStatus("Enter your Jaipur area manually.", true);
    openManualLocation();
    return;
  }

  const btn = button || document.getElementById("useCurrentLocation");
  bookingGeoBusy = true;
  setLocationCardState("loading", { label: "Getting your current location…" });
  setLocationStatus(opts.auto ? "Detecting location…" : "Allow location when asked…", false);
  setError(area, "");
  area.dataset.manual = "0";

  let finished = false;
  const finish = (nextState, nextOpts, statusMsg, isError) => {
    if (finished) return;
    finished = true;
    bookingGeoBusy = false;
    if (btn) btn.disabled = false;
    if (nextState) setLocationCardState(nextState, nextOpts || {});
    if (statusMsg != null) setLocationStatus(statusMsg, Boolean(isError));
  };

  // Hard stop so UI never stays on Locating forever.
  const watchdog = setTimeout(() => {
    finish("idle", { label: "Taking too long — tap Detect again" }, "Tap Detect current location.", true);
  }, 18000);

  const done = (nextState, nextOpts, statusMsg, isError) => {
    clearTimeout(watchdog);
    finish(nextState, nextOpts, statusMsg, isError);
  };

  const ask = (accurate) => {
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      setBookingCoords(lat, lng);
      readVisitorPlace(lat, lng, { force: true })
        .then((result) => {
          if (result && result.ok) {
            // Fully automatic: fill address + lat/lng and confirm.
            confirmDetectedLocation();
            clearTimeout(watchdog);
            finished = true;
            bookingGeoBusy = false;
            if (btn) btn.disabled = false;
            setLocationStatus("", false);
            return;
          }
          done("idle", { label: "Outside Jaipur service area" }, "", false);
        })
        .catch(() => {
          done(
            "idle",
            { label: "Couldn’t read address" },
            "Tap Detect again, or enter manually.",
            true
          );
        });
    }, (error) => {
      // 1 = PERMISSION_DENIED (user/browser blocked this site)
      // 2 = POSITION_UNAVAILABLE (phone GPS / network)
      // 3 = TIMEOUT
      const code = error && error.code;
      const denied = code === 1;
      if (!accurate && !denied) {
        ask(true);
        return;
      }
      clearBookingCoords();
      if (denied) {
        done(
          "idle",
          { label: "Allow location access" },
          "Chrome/Safari me is site ke liye Location = Allow karo, phir “Use my current location” dabao.",
          true
        );
        return;
      }
      done(
        "idle",
        { label: code === 3 ? "Location timed out" : "Couldn’t detect location" },
        code === 3
          ? "Phone ka GPS on karke phir try karo."
          : "Phone Location on karke phir “Use my current location” dabao.",
        true
      );
    }, {
      enableHighAccuracy: accurate,
      timeout: accurate ? 14000 : 9000,
      maximumAge: accurate ? 0 : 30000
    });
  };
  ask(false);
}

function applyPage() {
  document.querySelectorAll("[data-edit]").forEach((node) => {
    if (node.dataset.original == null) node.dataset.original = node.textContent;
  });
  const page = readStore(PAGE_KEY, null) || {};
  document.querySelectorAll("[data-edit]").forEach((node) => {
    node.textContent = page[node.dataset.edit] || node.dataset.original;
  });
  const phoneNode = document.querySelector("[data-edit='phone']");
  PHONE = phoneDigits(phoneNode ? phoneNode.textContent : "");
  document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
    link.href = "tel:+" + PHONE;
  });
  const emailNode = document.querySelector("[data-edit='email']");
  const email = emailNode ? emailNode.textContent.trim() : "";
  if (email.indexOf("@") !== -1) {
    document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
      link.href = "mailto:" + email;
    });
  }
  const shopPlace = "Durgapura, Jaipur, Rajasthan";
  const shopMap = "https://www.google.com/maps/place/Durgapura,+Jaipur,+Rajasthan/@26.8517972,75.7862232,15z";
  document.querySelectorAll("a.map-link:not(.visitor-place)").forEach((link) => {
    const label = link.querySelector("[data-edit='city']") || link;
    let place = label.textContent.trim();
    if (place === "Durgapura, Jaipur 302018") {
      place = shopPlace;
      label.textContent = shopPlace;
    }
    if (!place) return;
    link.href = place === shopPlace
      ? shopMap
      : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place);
  });
  document.querySelectorAll("[data-plan-key]").forEach((button) => {
    const name = document.querySelector('[data-edit="' + button.dataset.planKey + '"]');
    if (name && name.textContent.trim()) button.dataset.plan = name.textContent.trim();
  });
  document.querySelectorAll('script[type="application/ld+json"]').forEach((node) => {
    if (node.textContent.indexOf("LocalBusiness") === -1) return;
    try {
      const data = JSON.parse(node.textContent);
      data.telephone = "+" + PHONE;
      if (email.indexOf("@") !== -1) data.email = email;
      node.textContent = JSON.stringify(data);
    } catch (error) {
      return;
    }
  });
  if (Array.isArray(page.checks)) renderChecks(page.checks);
  if (Array.isArray(page.services)) renderServices(page.services);
  if (Array.isArray(page.plans)) renderPlans(page.plans);
  if (Array.isArray(page.steps)) renderSteps(page.steps);
  if (Array.isArray(page.points)) renderPoints(page.points);
  if (Array.isArray(page.reviews)) renderReviews();
}

function applyMarket() {
  const market = readStore(MARKET_KEY, null);
  const home = document.getElementById("booking");
  if (home) {
    document.title = market && market.title ? market.title : originalTitle;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", market && market.description ? market.description : originalDescription);
  }
  document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
    if (link.id === "waGo") return;
    const url = new URL("https://wa.me/" + PHONE);
    if (market && market.whatsapp) url.searchParams.set("text", market.whatsapp);
    link.href = url.toString();
  });
}

function applyDesk() {
  applyPage();
  applyFaqs();
  applyMarket();
  applyCovers();
}

