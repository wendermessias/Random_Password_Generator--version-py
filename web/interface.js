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
    byId("empty-result").hidden = false;
    byId("result-content").hidden = true;
    byId("result-content").classList.add("hidden");
    byId("pin-security-note").hidden = true;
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
    byId("result-title").textContent = {
      password: "Sua senha",
      passphrase: "Sua frase-senha",
      pin: "Seu PIN",
    }[mode];
    byId("empty-result-title").textContent = {
      password: "Sua senha aparecerá aqui",
      passphrase: "Sua frase-senha aparecerá aqui",
      pin: "Seu PIN aparecerá aqui",
    }[mode];
    byId("empty-result-copy").textContent = "Ajuste as opções e gere uma credencial para ver o resultado.";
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
    const secret = byId("secret-output");
    secret.value = value;
    secret.type = "password";
    byId("toggle-visibility").textContent = "◉";
    byId("toggle-visibility").setAttribute("aria-label", "Mostrar credencial");
    byId("result-title").textContent = {
      password: "Sua senha",
      passphrase: "Sua frase-senha",
      pin: "Seu PIN",
    }[activeMode];
    const badge = byId("strength-badge");
    badge.textContent = activeMode === "pin" ? `${bits.toFixed(1)} bits` : strength.label;
    badge.className = activeMode === "pin" ? "strength-badge" : `strength-badge ${strength.level}`;
    const fill = byId("strength-fill");
    const scaleBits = activeMode === "pin" ? 40 : 128;
    fill.style.width = `${Math.min((bits / scaleBits) * 100, 100)}%`;
    fill.style.background = activeMode === "pin"
      ? "var(--accent)"
      : strength.level === "strong" ? "var(--good)" : strength.level === "medium" ? "var(--warning)" : "var(--danger)";
    const bitEstimate = activeMode === "pin" ? bits.toFixed(1) : Math.round(bits);
    byId("strength-detail").textContent = `${detail} · estimativa aproximada de ${bitEstimate} bits.`;
    byId("pin-security-note").hidden = activeMode !== "pin";
    byId("copy-status").textContent = "";
    byId("empty-result").hidden = true;
    byId("result-content").hidden = false;
    byId("result-content").classList.remove("hidden");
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
        const noDuplicates = byId("pin-no-duplicates").checked;
        const result = tools.generatePin(length, noDuplicates);
        const combinations = noDuplicates
          ? Array.from({ length }, (_, index) => 10 - index).reduce((total, choices) => total * choices, 1)
          : 10 ** length;
        const bits = Math.log2(combinations);
        byId("pin-combinations").textContent = combinations.toLocaleString("pt-BR");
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
