
/*
  SUPABASE KONFIGURATION
  Hier deine Project URL und deinen Publishable Key eintragen.
  Niemals den Service Role Key hier eintragen!
*/

const SUPABASE_URL = "https://jauxmuwvcplfnobqeaeh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_SQUzB3Bo1G8RaQD4wDTjPw_QdLSi4_s";

document.addEventListener("DOMContentLoaded", () => {
  // Ladebildschirm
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

  // Countdown bis zum Geburtstag
  const eventDate = new Date(2026, 11, 22, 18, 0, 0).getTime();

  const daysElement = document.getElementById("days");
  const hoursElement = document.getElementById("hours");
  const minutesElement = document.getElementById("minutes");
  const secondsElement = document.getElementById("seconds");

  function updateCountdown() {
    if (
      !daysElement ||
      !hoursElement ||
      !minutesElement ||
      !secondsElement
    ) {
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

  // RSVP Elemente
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

  // Persönlichen Einladungscode aus der URL lesen
  const urlParams = new URLSearchParams(window.location.search);
  const inviteToken = urlParams.get("invite");

  function showStatus(message, isError = false) {
    statusElement.textContent = message;
    statusElement.classList.toggle("error", isError);
  }

  function showNoInvite() {
    rsvpLoading.hidden = true;
    rsvpFormCard.hidden = true;
    rsvpNoInvite.hidden = false;
  }

  function showForm() {
    rsvpLoading.hidden = true;
    rsvpNoInvite.hidden = true;
    rsvpFormCard.hidden = false;
  }

  function updateOvernightVisibility() {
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

  // Supabase initialisieren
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

  // API-Aufruf an die Edge Function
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

    return data;
  }

  // Vorhandene Anmeldung laden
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

      guestName.textContent = `Willkommen, ${result.guest}!`;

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
        showStatus("Du bist noch nicht angemeldet.");
      }

      updateOvernightVisibility();
      showForm();
    } catch (error) {
      console.error("RSVP loading failed:", error);

      rsvpLoading.hidden = true;
      rsvpFormCard.hidden = true;
      rsvpNoInvite.hidden = false;

      const message = rsvpNoInvite.querySelector("small");

      if (message) {
        message.textContent =
          error.message === "Ungültiger Einladungslink."
            ? "Dieser Einladungslink ist ungültig. Bitte kontaktiere Timon."
            : "Die Anmeldung konnte gerade nicht geladen werden. Bitte versuche es später erneut.";
      }
    }
  }

  // Auswahl der Übernachtung an die Teilnahme koppeln
  attendanceInput.addEventListener("change", updateOvernightVisibility);

  // Anmeldung speichern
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

  // RSVP nur mit persönlichem Link laden
  if (inviteToken) {
    loadRsvp();
  } else {
    showNoInvite();
  }
});
