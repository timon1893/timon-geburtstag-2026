
/*
  SUPABASE KONFIGURATION
  Hier deine Project URL und deinen Publishable Key eintragen.
  Niemals den Service Role Key hier eintragen!
*/

const SUPABASE_URL = "https://jauxmuwvcplfnobqeaeh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_SQUzB3Bo1G8RaQD4wDTjPw_QdLSi4_s";

document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // LADEBILDSCHIRM
  // ==========================================

  const loader = document.getElementById("pageLoader");

  function hideLoader() {
    if (loader) {
      setTimeout(() => {
        loader.classList.add("hidden");
      }, 500);
    }
  }

  if (document.readyState === "complete") {
    hideLoader();
  } else {
    window.addEventListener("load", hideLoader, { once: true });
  }

  // ==========================================
  // COUNTDOWN
  // ==========================================

  const eventDate = new Date(2026, 11, 22, 18, 0, 0).getTime();

  const daysElement = document.getElementById("days");
  const hoursElement = document.getElementById("hours");
  const minutesElement = document.getElementById("minutes");
  const secondsElement = document.getElementById("seconds");

  function updateCountdown() {
    if (!daysElement || !hoursElement || !minutesElement || !secondsElement) {
      return;
    }

    const distance = eventDate - Date.now();

    if (distance <= 0) {
      daysElement.textContent = "000";
      hoursElement.textContent = "00";
      minutesElement.textContent = "00";
      secondsElement.textContent = "00";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const minutes = Math.floor(
      (distance % (1000 * 60 * 60)) / (1000 * 60)
    );
    const seconds = Math.floor(
      (distance % (1000 * 60)) / 1000
    );

    daysElement.textContent = String(days).padStart(3, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ==========================================
  // EINLADUNGSCODE
  // ==========================================

  const urlParams = new URLSearchParams(window.location.search);
  const inviteToken = urlParams.get("invite");

  // ==========================================
  // RSVP ELEMENTE
  // ==========================================

  const rsvpLoading = document.getElementById("rsvpLoading");
  const rsvpNoInvite = document.getElementById("rsvpNoInvite");
  const rsvpFormCard = document.getElementById("rsvpFormCard");
  const rsvpForm = document.getElementById("rsvpForm");
  const guestName = document.getElementById("guestName");
  const attendanceInput = document.getElementById("attendance");
  const overnightGroup = document.getElementById("overnightGroup");
  const messageInput = document.getElementById("rsvpMessage");
  const submitButton = document.getElementById("rsvpSubmit");
  const statusElement = document.getElementById("rsvpStatus");

  // ==========================================
  // SUPABASE INITIALISIEREN
  // ==========================================

  let supabaseClient = null;

  try {
    if (
      SUPABASE_URL.startsWith("https://") &&
      SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_") &&
      window.supabase
    ) {
      supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
      );
    }
  } catch (error) {
    console.error("Supabase initialization failed:", error);
  }

  // ==========================================
  // API-AUFRUF
  // ==========================================

  async function callBirthdayApi(payload) {
    if (!supabaseClient) {
      throw new Error(
        "Die Verbindung zur Datenbank ist noch nicht konfiguriert."
      );
    }

    const { data, error } = await supabaseClient.functions.invoke(
      "birthday-api",
      {
        body: payload,
      }
    );

    if (error) {
      let serverMessage = "";

      try {
        if (error.context instanceof Response) {
          const errorBody = await error.context.clone().json();
          serverMessage = errorBody.error || "";
        }
      } catch (_) {
        // Falls die Antwort kein JSON enthält.
      }

      throw new Error(
        serverMessage || error.message || "Die Anfrage ist fehlgeschlagen."
      );
    }

    if (data && data.error) {
      throw new Error(data.error);
    }

    if (data && data.success === false) {
      throw new Error(data.error || "Die Anfrage ist fehlgeschlagen.");
    }

    return data;
  }

  // ==========================================
  // STATUSMELDUNGEN
  // ==========================================

  function showStatus(message, isError = false) {
    if (!statusElement) return;

    statusElement.textContent = message;
    statusElement.classList.toggle("error", isError);
  }

  function showNoInvite() {
    if (rsvpLoading) rsvpLoading.hidden = true;
    if (rsvpFormCard) rsvpFormCard.hidden = true;
    if (rsvpNoInvite) rsvpNoInvite.hidden = false;
  }

  function showForm() {
    if (rsvpLoading) rsvpLoading.hidden = true;
    if (rsvpNoInvite) rsvpNoInvite.hidden = true;
    if (rsvpFormCard) rsvpFormCard.hidden = false;
  }

  // ==========================================
  // ÜBERNACHTUNG
  // ==========================================

  function updateOvernightVisibility() {
    if (!attendanceInput || !overnightGroup || !rsvpForm) return;

    const isAttending = attendanceInput.value === "yes";

    overnightGroup.hidden = !isAttending;

    if (!isAttending) {
      const noOption = rsvpForm.querySelector(
        'input[name="overnight"][value="no"]'
      );

      if (noOption) {
        noOption.checked = true;
      }
    }
  }

  // ==========================================
  // MYSTERY DECK
  // ==========================================

  const mysterySection = document.getElementById("mysterySection");
  const mysteryWelcome = document.getElementById("mystery-welcome");

  const missionSlots = {
    1: {
      slot: document.getElementById("missionSlot1"),
      status: document.getElementById("missionStatus1"),
      card: document.getElementById("missionCard1"),
      back: document.getElementById("missionBack1"),
      front: document.getElementById("missionFront1"),
      artwork: document.getElementById("missionArtwork1"),
      category: document.getElementById("missionCategory1"),
      title: document.getElementById("missionTitle1"),
      description: document.getElementById("missionDescription1"),
      code: document.getElementById("missionCode1"),
      attempts: document.getElementById("missionAttempts1"),
      draw: document.getElementById("missionDraw1"),
      actions: document.getElementById("missionActions1"),
      reject: document.getElementById("missionReject1"),
      accept: document.getElementById("missionAccept1"),
      accepted: document.getElementById("missionAccepted1"),
      message: document.getElementById("missionMessage1"),
    },
    2: {
      slot: document.getElementById("missionSlot2"),
      status: document.getElementById("missionStatus2"),
      card: document.getElementById("missionCard2"),
      back: document.getElementById("missionBack2"),
      front: document.getElementById("missionFront2"),
      artwork: document.getElementById("missionArtwork2"),
      category: document.getElementById("missionCategory2"),
      title: document.getElementById("missionTitle2"),
      description: document.getElementById("missionDescription2"),
      code: document.getElementById("missionCode2"),
      attempts: document.getElementById("missionAttempts2"),
      draw: document.getElementById("missionDraw2"),
      actions: document.getElementById("missionActions2"),
      reject: document.getElementById("missionReject2"),
      accept: document.getElementById("missionAccept2"),
      accepted: document.getElementById("missionAccepted2"),
      message: document.getElementById("missionMessage2"),
    },
  };

  const missionState = {
    1: { attempts: 0, challenge: null, accepted: false, pending: false },
    2: { attempts: 0, challenge: null, accepted: false, pending: false },
  };

  // ==========================================
  // FANTASY-KARTENBILDER LADEN
  // ==========================================

  function loadMissionArtwork(slotNumber, challenge) {
    const elements = missionSlots[slotNumber];

    if (!elements || !elements.artwork) return;

    const artwork = elements.artwork;
    const code = String(challenge?.code || "").trim().toUpperCase();

    if (!/^C(?:0[1-9]|[12][0-9]|30)$/.test(code)) {
      artwork.hidden = true;
      artwork.removeAttribute("src");

      console.warn("Ungültiger Missionskarten-Code:", code);
      return;
    }

    const imagePath = `assets/missions/${code}.png`;

    artwork.alt = `Fantasy-Illustration der Mission ${code}`;
    artwork.hidden = false;

    artwork.onerror = () => {
      artwork.hidden = true;
      console.error(`Missionsbild konnte nicht geladen werden: ${imagePath}`);
    };

    artwork.onload = () => {
      artwork.hidden = false;
    };

    if (artwork.getAttribute("src") !== imagePath) {
      artwork.src = imagePath;
    }
  }

  // ==========================================
  // MISSIONEN: STATUS UND ANZEIGE
  // ==========================================

  function setMissionMessage(slotNumber, message, isError = false) {
    const elements = missionSlots[slotNumber];
    if (!elements || !elements.message) return;

    elements.message.textContent = message || "";
    elements.message.classList.toggle("error", isError);
  }

  function setMissionButtons(slotNumber, mode) {
    const elements = missionSlots[slotNumber];
    if (!elements) return;

    if (elements.draw) {
      elements.draw.hidden = mode !== "draw";
      elements.draw.disabled = false;
    }

    if (elements.actions) {
      elements.actions.hidden = mode !== "actions";
    }

    if (elements.accepted) {
      elements.accepted.hidden = mode !== "accepted";
    }

    if (elements.reject) elements.reject.disabled = false;
    if (elements.accept) elements.accept.disabled = false;
  }

  // ==========================================
  // NEUE KARTENANIMATION
  // ==========================================

  function playMissionRevealAnimation(slotNumber) {
    const elements = missionSlots[slotNumber];

    if (!elements || !elements.card) return;

    const card = elements.card;

    card.classList.remove("is-drawing", "is-revealing");

    // Animation zuverlässig neu starten.
    void card.offsetWidth;

    requestAnimationFrame(() => {
      card.classList.add("is-revealing");

      setTimeout(() => {
        card.classList.remove("is-revealing");
      }, 1000);
    });
  }

  function showMissionCard(
    slotNumber,
    challenge,
    attempts,
    accepted = false,
    animateReveal = false
  ) {
    const elements = missionSlots[slotNumber];
    if (!elements || !challenge) return;

    missionState[slotNumber].challenge = challenge;
    missionState[slotNumber].attempts = Number(attempts) || 0;
    missionState[slotNumber].accepted = accepted;
    missionState[slotNumber].pending = !accepted;

    if (elements.card) elements.card.hidden = false;
    if (elements.back) elements.back.hidden = true;
    if (elements.front) elements.front.hidden = false;

    loadMissionArtwork(slotNumber, challenge);

    if (elements.category) {
      elements.category.textContent = challenge.category || "GEHEIME MISSION";
    }

    if (elements.title) {
      elements.title.textContent = challenge.title || "Deine Mission";
    }

    if (elements.description) {
      elements.description.textContent = challenge.description || "";
    }

    if (elements.code) {
      elements.code.textContent = challenge.code || "";
    }

    if (elements.attempts) {
      const remaining = Math.max(0, 3 - missionState[slotNumber].attempts);

      elements.attempts.textContent = accepted
        ? "MISSION GESICHERT"
        : `${remaining} neue ${remaining === 1 ? "Chance" : "Chancen"} verfügbar`;
    }

    if (elements.status) {
      elements.status.textContent = accepted
        ? "MISSION ANGENOMMEN"
        : "DEINE KARTE";
    }

    setMissionButtons(slotNumber, accepted ? "accepted" : "actions");

    setMissionMessage(
      slotNumber,
      accepted
        ? "Diese Mission gehört jetzt dir. Sie kann nicht mehr geändert werden."
        : "Entscheide selbst: annehmen oder eine andere Karte ziehen."
    );

    // Nur bei einer gerade neu gezogenen Karte animieren.
    // Beim Laden bereits vorhandener Missionen bleibt die Animation aus.
    if (animateReveal) {
      playMissionRevealAnimation(slotNumber);
    }
  }

  function resetMissionSlot(slotNumber, attempts = 0) {
    const elements = missionSlots[slotNumber];
    if (!elements) return;

    if (elements.card) {
      elements.card.classList.remove("is-drawing", "is-revealing");
    }

    missionState[slotNumber] = {
      attempts,
      challenge: null,
      accepted: false,
      pending: false,
    };

    if (elements.card) elements.card.hidden = true;
    if (elements.back) elements.back.hidden = false;
    if (elements.front) elements.front.hidden = true;

    if (elements.artwork) {
      elements.artwork.hidden = true;
      elements.artwork.removeAttribute("src");
      elements.artwork.onload = null;
      elements.artwork.onerror = null;
    }

    if (elements.status) {
      elements.status.textContent = "NOCH NICHT GEZOGEN";
    }

    if (elements.attempts) {
      const remaining = Math.max(0, 3 - attempts);

      elements.attempts.textContent =
        `${remaining} ${remaining === 1 ? "Versuch" : "Versuche"} verfügbar`;
    }

    setMissionButtons(slotNumber, "draw");

    if (elements.draw) {
      elements.draw.textContent =
        attempts > 0 ? "NEUE KARTE ZIEHEN" : "KARTE ZIEHEN";

      elements.draw.disabled = attempts >= 3;
    }

    setMissionMessage(
      slotNumber,
      attempts >= 3
        ? "Du hast alle drei Ziehversuche für diesen Platz genutzt."
        : ""
    );
  }

  function setMissionLoading(slotNumber, loading, action = "draw") {
    const elements = missionSlots[slotNumber];
    if (!elements) return;

    if (action === "draw" && elements.draw) {
      elements.draw.disabled = loading;

      elements.draw.textContent = loading
        ? "KARTE WIRD GEZOGEN ..."
        : missionState[slotNumber].attempts > 0
          ? "NEUE KARTE ZIEHEN"
          : "KARTE ZIEHEN";

      // Während der Anfrage die verdeckte Karte einblenden
      // und mit einem goldenen Puls animieren.
      if (elements.card) {
        if (loading) {
          elements.card.hidden = false;
          elements.card.classList.remove("is-revealing");

          if (elements.back) elements.back.hidden = false;
          if (elements.front) elements.front.hidden = true;

          elements.card.classList.add("is-drawing");
        } else {
          elements.card.classList.remove("is-drawing");
        }
      }
    }

    if (action === "resolve") {
      if (elements.accept) elements.accept.disabled = loading;
      if (elements.reject) elements.reject.disabled = loading;
    }
  }

  // ==========================================
  // MISSIONEN: KARTE ZIEHEN
  // ==========================================

  async function drawMission(slotNumber) {
    const elements = missionSlots[slotNumber];
    if (!elements || !inviteToken) return;

    if (missionState[slotNumber].accepted) return;

    setMissionLoading(slotNumber, true, "draw");
    setMissionMessage(slotNumber, "");

    try {
      const response = await callBirthdayApi({
        action: "draw_mission",
        token: inviteToken,
        slot: slotNumber,
      });

      const mission = response.mission;

      if (!mission || !mission.challenge) {
        throw new Error(
          mission?.error || "Die gezogene Mission konnte nicht geladen werden."
        );
      }

      const attempts = Number(mission.attempts) || 0;

      // Die Edge Function entscheidet serverseitig,
      // ob die dritte Karte automatisch angenommen wurde.
      const autoAccepted =
        response.auto_accepted === true ||
        mission.auto_accepted === true;

      showMissionCard(
        slotNumber,
        mission.challenge,
        attempts,
        autoAccepted,
        true
      );

      if (autoAccepted) {
        setMissionMessage(
          slotNumber,
          "Deine letzte Karte wurde automatisch angenommen. Diese Mission gehört jetzt dir!"
        );
      }

    } catch (error) {
      console.error(`Mission ${slotNumber} draw failed:`, error);

      setMissionMessage(
        slotNumber,
        error.message || "Die Karte konnte nicht gezogen werden.",
        true
      );

      if (
        /drei|3 versuch|maximal|keine weiteren/i.test(error.message || "")
      ) {
        missionState[slotNumber].attempts = 3;
        resetMissionSlot(slotNumber, 3);
        setMissionMessage(slotNumber, error.message, true);
      }

    } finally {
      setMissionLoading(slotNumber, false, "draw");
    }
  }

  // ==========================================
  // MISSIONEN: ANNEHMEN ODER ABLEHNEN
  // ==========================================

  async function resolveMission(slotNumber, decision, automatic = false) {
    const elements = missionSlots[slotNumber];
    if (!elements || !inviteToken) return;

    if (!missionState[slotNumber].challenge) return;

    setMissionLoading(slotNumber, true, "resolve");
    setMissionMessage(slotNumber, "");

    try {
      const response = await callBirthdayApi({
        action: "resolve_mission",
        token: inviteToken,
        slot: slotNumber,
        decision,
      });

      const result = response.result;

      if (!result || result.success === false) {
        throw new Error(
          result?.error ||
          "Deine Entscheidung konnte nicht gespeichert werden."
        );
      }

      if (decision === "accept") {
        missionState[slotNumber].accepted = true;
        missionState[slotNumber].pending = false;

        showMissionCard(
          slotNumber,
          missionState[slotNumber].challenge,
          missionState[slotNumber].attempts,
          true
        );

        if (automatic) {
          setMissionMessage(
            slotNumber,
            "Deine letzte Karte wurde automatisch angenommen. Diese Mission gehört jetzt dir!"
          );
        }

      } else {
        const previousAttempts = missionState[slotNumber].attempts;

        resetMissionSlot(slotNumber, previousAttempts);

        setMissionMessage(
          slotNumber,
          result.message || "Die Karte wurde abgelehnt. Ziehe eine neue!"
        );
      }

    } catch (error) {
      console.error(`Mission ${slotNumber} resolve failed:`, error);

      setMissionMessage(
        slotNumber,
        error.message ||
          "Deine Entscheidung konnte nicht gespeichert werden.",
        true
      );

    } finally {
      setMissionLoading(slotNumber, false, "resolve");
    }
  }

  // ==========================================
  // MISSIONEN: BEREITS GEZOGENE KARTEN LADEN
  // ==========================================

  async function loadMissions() {
    if (!inviteToken || !mysterySection) return;

    mysterySection.hidden = false;

    if (mysteryWelcome && guestName) {
      mysteryWelcome.textContent = guestName.textContent;
    }

    resetMissionSlot(1);
    resetMissionSlot(2);

    try {
      const response = await callBirthdayApi({
        action: "get_missions",
        token: inviteToken,
      });

      const missions = response.missions || [];

      missions.forEach((mission) => {
        const slotNumber = Number(mission.mission_slot);

        if (![1, 2].includes(slotNumber)) return;

        const attempts = Number(mission.attempts) || 0;

        if (!mission.challenge || mission.status === "empty") {
          resetMissionSlot(slotNumber, attempts);
          return;
        }

        const accepted = mission.status === "accepted";

        // Bereits gespeicherte Karten ohne Animation anzeigen.
        showMissionCard(
          slotNumber,
          mission.challenge,
          attempts,
          accepted
        );
      });

    } catch (error) {
      console.error("Loading missions failed:", error);

      setMissionMessage(
        1,
        "Deine Missionen konnten gerade nicht geladen werden. Bitte lade die Seite erneut.",
        true
      );

      setMissionMessage(
        2,
        "Die Missionsübersicht ist momentan nicht erreichbar.",
        true
      );
    }
  }

  // ==========================================
  // MISSIONEN: BUTTONS VERBINDEN
  // ==========================================

  [1, 2].forEach((slotNumber) => {
    const elements = missionSlots[slotNumber];
    if (!elements) return;

    if (elements.draw) {
      elements.draw.addEventListener("click", () => {
        drawMission(slotNumber);
      });
    }

    if (elements.reject) {
      elements.reject.addEventListener("click", () => {
        resolveMission(slotNumber, "reject");
      });
    }

    if (elements.accept) {
      elements.accept.addEventListener("click", () => {
        resolveMission(slotNumber, "accept");
      });
    }
  });

  // ==========================================
  // RSVP LADEN
  // ==========================================

  async function loadRsvp() {
    if (!inviteToken) {
      showNoInvite();
      return;
    }

    try {
      const result = await callBirthdayApi({
        action: "get_rsvp",
        token: inviteToken,
      });

      const displayName = result.guest || result.display_name || "Gast";

      if (guestName) {
        guestName.textContent = `Willkommen, ${displayName}!`;
      }

      if (result.rsvp) {
        attendanceInput.value = result.rsvp.attendance || "";
        messageInput.value = result.rsvp.message || "";

        const overnightValue = result.rsvp.overnight ? "yes" : "no";

        const overnightOption = rsvpForm.querySelector(
          `input[name="overnight"][value="${overnightValue}"]`
        );

        if (overnightOption) {
          overnightOption.checked = true;
        }

        showStatus("Deine bisherige Anmeldung wurde geladen.");

      } else {
        attendanceInput.value = "";
        messageInput.value = "";

        showStatus("Du bist noch nicht angemeldet.");
      }

      updateOvernightVisibility();
      showForm();

      await loadMissions();

    } catch (error) {
      console.error("RSVP loading failed:", error);

      if (rsvpLoading) rsvpLoading.hidden = true;
      if (rsvpFormCard) rsvpFormCard.hidden = true;
      if (rsvpNoInvite) rsvpNoInvite.hidden = false;

      const message = rsvpNoInvite?.querySelector("small");

      if (message) {
        message.textContent =
          error.message === "Ungültiger Einladungscode" ||
          error.message === "Ungültiger Einladungslink."
            ? "Dieser Einladungslink ist ungültig. Bitte kontaktiere Timon."
            : "Die Einladung konnte gerade nicht geladen werden. Bitte versuche es später erneut.";
      }
    }
  }

  // ==========================================
  // RSVP EVENTS
  // ==========================================

  if (attendanceInput) {
    attendanceInput.addEventListener("change", updateOvernightVisibility);
  }

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const attendance = attendanceInput.value;

      if (!["yes", "no"].includes(attendance)) {
        showStatus("Bitte wähle aus, ob du dabei bist.", true);
        return;
      }

      const selectedOvernight = rsvpForm.querySelector(
        'input[name="overnight"]:checked'
      );

      const overnight =
        attendance === "yes" &&
        selectedOvernight &&
        selectedOvernight.value === "yes";

      const message = messageInput.value.trim();

      submitButton.disabled = true;
      submitButton.textContent = "WIRD GESPEICHERT ...";
      showStatus("");

      try {
        await callBirthdayApi({
          action: "save_rsvp",
          token: inviteToken,
          attendance,
          overnight,
          message,
        });

        showStatus(
          attendance === "yes"
            ? "Deine Anmeldung wurde erfolgreich gespeichert. Wir freuen uns auf dich!"
            : "Deine Absage wurde gespeichert. Schade, dass du nicht dabei sein kannst."
        );

        submitButton.textContent = "ÄNDERUNGEN SPEICHERN ↗";

      } catch (error) {
        console.error("RSVP saving failed:", error);

        showStatus(
          error.message || "Deine Anmeldung konnte nicht gespeichert werden.",
          true
        );

        submitButton.textContent = "ERNEUT VERSUCHEN ↗";

      } finally {
        submitButton.disabled = false;
      }
    });
  }

  // ==========================================
  // START
  // ==========================================

  if (inviteToken) {
    loadRsvp();
  } else {
    showNoInvite();
  }
});
