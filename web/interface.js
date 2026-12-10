(() => {
  "use strict";

  const tools = window.PasswordTools;
  const byId = (id) => document.getElementById(id);
  const tabs = Array.from(document.querySelectorAll(".mode-tab"));
  const panels = {
    password: byId("panel-password"),
    passphrase: byId("panel-passphrase"),
    pin: byId("panel-pin"),
  };
  let activeMode = "password";
  let applyingPreset = false;

  function showError(message) {
    const error = byId("error-message");
    error.textContent = message;
    error.hidden = !message;
  }

  function clearResult() {
    byId("result-card").hidden = true;
    byId("result-card").classList.add("hidden");
    byId("secret-output").value = "";
    byId("copy-status").textContent = "";
  }

  function setMode(mode) {
    if (activeMode !== mode) clearResult();
    activeMode = mode;
    tabs.forEach((tab) => {
      const selected = tab.dataset.mode === mode;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    Object.entries(panels).forEach(([key, panel]) => {
      panel.hidden = key !== mode;
    });
    byId("generate-button").textContent = {
      password: "Gerar senha segura",
      passphrase: "Gerar frase-senha",
      pin: "Gerar PIN",
    }[mode];
    showError("");
  }

  function applyPreset(name) {
    if (name === "custom") return;
    applyingPreset = true;
    const presets = {
      balanced: { lowercase: true, uppercase: true, numbers: true, symbols: true, excludeAmbiguous: false, noDuplicates: false, customSymbols: tools.DEFAULT_SYMBOLS },
      compatible: { lowercase: true, uppercase: true, numbers: true, symbols: false, excludeAmbiguous: true, noDuplicates: false, customSymbols: tools.DEFAULT_SYMBOLS },
      easy: { lowercase: true, uppercase: false, numbers: true, symbols: false, excludeAmbiguous: true, noDuplicates: false, customSymbols: tools.DEFAULT_SYMBOLS },
    };
    const values = presets[name];
    Object.entries(values).forEach(([key, value]) => {
      if (key === "customSymbols") byId("custom-symbols").value = value;
      else byId(key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)).checked = value;
    });
    byId("custom-symbols").disabled = !values.symbols;
    applyingPreset = false;
  }

  function markPresetCustom() {
    if (!applyingPreset && byId("preset").value !== "custom") byId("preset").value = "custom";
  }

  function renderResult(value, bits, detail) {
    const strength = tools.estimateStrength(bits);
    const resultCard = byId("result-card");
    const secret = byId("secret-output");
    const serviceName = byId("service-name").value.trim();
    secret.value = value;
    secret.type = "password";
    byId("toggle-visibility").textContent = "◉";
    byId("toggle-visibility").setAttribute("aria-label", "Mostrar credencial");
    byId("result-title").textContent = serviceName ? `Credencial para ${serviceName}` : "Sua credencial";
    const badge = byId("strength-badge");
    badge.textContent = strength.label;
    badge.className = `strength-badge ${strength.level}`;
    const fill = byId("strength-fill");
    fill.style.width = `${Math.min((bits / 128) * 100, 100)}%`;
    fill.style.background = strength.level === "strong" ? "var(--good)" : strength.level === "medium" ? "var(--warning)" : "var(--danger)";
    byId("strength-detail").textContent = `${detail} · estimativa aproximada de ${Math.round(bits)} bits.`;
    byId("copy-status").textContent = "";
    resultCard.hidden = false;
    resultCard.classList.remove("hidden");
  }

  function generate() {
    showError("");
    try {
      if (!window.crypto || typeof window.crypto.getRandomValues !== "function") {
        throw new Error("Este navegador não oferece geração aleatória segura. Atualize o navegador e tente novamente.");
      }

      if (activeMode === "password") {
        const options = {
          length: Number(byId("password-length").value),
          lowercase: byId("lowercase").checked,
          uppercase: byId("uppercase").checked,
          numbers: byId("numbers").checked,
          symbols: byId("symbols").checked,
          customSymbols: byId("custom-symbols").value,
          excludeAmbiguous: byId("exclude-ambiguous").checked,
          noDuplicates: byId("no-duplicates").checked,
        };
        const result = tools.generatePassword(options);
        const bits = result.value.length * Math.log2(result.alphabetSize);
        renderResult(result.value, bits, `${result.value.length} caracteres · alfabeto de ${result.alphabetSize} caracteres`);
      } else if (activeMode === "passphrase") {
        const options = {
          wordCount: Number(byId("word-count").value),
          separator: byId("separator").value,
          capitalize: byId("capitalize-words").checked,
          appendNumber: byId("passphrase-number").checked,
        };
        const result = tools.generatePassphrase(options);
        const bits = result.wordCount * Math.log2(result.wordListSize) + (options.appendNumber ? Math.log2(1000) : 0);
        renderResult(result.value, bits, `${result.wordCount} palavras escolhidas de uma lista local com ${result.wordListSize} palavras`);
      } else {
        const length = Number(byId("pin-length").value);
        const result = tools.generatePin(length, byId("pin-no-duplicates").checked);
        const bits = length * Math.log2(10);
        renderResult(result.value, bits, `${length} dígitos${byId("pin-no-duplicates").checked ? " sem repetição" : ""}`);
      }
    } catch (error) {
      showError(error.message || "Não foi possível gerar a credencial.");
    }
  }

  async function copySecret() {
    const input = byId("secret-output");
    if (!input.value) return;
    try {
      await navigator.clipboard.writeText(input.value);
      byId("copy-status").textContent = "Copiado para a área de transferência.";
    } catch (_error) {
      input.type = "text";
      input.select();
      const copied = document.execCommand("copy");
      input.type = "password";
      byId("copy-status").textContent = copied ? "Copiado para a área de transferência." : "Selecione e copie a credencial manualmente.";
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const nextIndex = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      tabs[nextIndex].focus();
      setMode(tabs[nextIndex].dataset.mode);
    });
  });

  byId("preset").addEventListener("change", (event) => applyPreset(event.target.value));
  ["lowercase", "uppercase", "numbers", "symbols", "exclude-ambiguous", "no-duplicates"].forEach((id) => {
    byId(id).addEventListener("change", () => {
      markPresetCustom();
      byId("custom-symbols").disabled = !byId("symbols").checked;
    });
  });
  byId("custom-symbols").addEventListener("input", markPresetCustom);
  byId("password-length").addEventListener("input", (event) => {
    byId("password-length-value").textContent = event.target.value;
  });
  byId("generate-button").addEventListener("click", generate);
  byId("clear-button").addEventListener("click", () => {
    clearResult();
    byId("service-name").value = "";
    showError("");
  });
  byId("toggle-visibility").addEventListener("click", () => {
    const input = byId("secret-output");
    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    byId("toggle-visibility").textContent = reveal ? "◎" : "◉";
    byId("toggle-visibility").setAttribute("aria-label", reveal ? "Ocultar credencial" : "Mostrar credencial");
  });
  byId("copy-button").addEventListener("click", copySecret);

  applyPreset(byId("preset").value);
  byId("custom-symbols").disabled = !byId("symbols").checked;
  setMode("password");
})();
