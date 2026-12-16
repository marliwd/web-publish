// Shared class-code logic for the classroom experiments.
//
// The correct code is NOT stored here or anywhere on the site. Valid codes are
// document IDs in the Firestore "classCodes" collection, and the database
// itself refuses requests that use any other code (see firestore.rules).

const STORAGE_KEY = "class-code";

// Codes ignore case and may use letters, numbers and hyphens.
// Returns "" if the text can't be a code.
export function cleanCode(text) {
  const code = text.trim().toLowerCase();
  return /^[a-z0-9-]+$/.test(code) ? code : "";
}

// Remember the code for this browser tab, so students type it only once.
export function savedCode() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) || "";
  } catch (err) {
    return ""; // Storage unavailable (private browsing, etc.).
  }
}

export function saveCode(code) {
  try {
    sessionStorage.setItem(STORAGE_KEY, code);
  } catch (err) {
    // Storage unavailable: students just retype the code on the next page.
  }
}

// Runs the code screen on a results page. `prefix` is the page's ID prefix.
// `listen(code, onAllowed, onRefused)` starts the live results; the page
// unlocks only after the database accepts the code.
export function setUpGate(prefix, listen) {
  const card = document.getElementById(prefix + "-gate-card");
  const form = document.getElementById(prefix + "-gate-form");
  const input = document.getElementById(prefix + "-gate-input");
  const errorEl = document.getElementById(prefix + "-gate-error");
  const contentEl = document.getElementById(prefix + "-content");
  const button = form.querySelector("button");

  function showError(message) {
    card.hidden = false;
    contentEl.hidden = true;
    button.disabled = false;
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function tryCode(code) {
    button.disabled = true;
    errorEl.hidden = true;
    listen(
      code,
      function onAllowed() {
        saveCode(code);
        card.hidden = true;
        contentEl.hidden = false;
      },
      function onRefused(err) {
        console.error(err);
        if (err.code === "permission-denied") {
          saveCode("");
          showError("That code isn't right — try again.");
        } else {
          showError("Couldn't load the results. Please try again.");
        }
      }
    );
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const code = cleanCode(input.value);
    input.value = "";
    if (code) {
      tryCode(code);
    } else {
      showError("That code isn't right — try again.");
    }
  });

  if (savedCode()) tryCode(savedCode());
}
