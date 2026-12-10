(function (root, factory) {
  const tools = factory();
  if (typeof module === "object" && module.exports) module.exports = tools;
  if (root) root.PasswordTools = tools;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_SYMBOLS = "!@#$%&*+-_?";
  const AMBIGUOUS = new Set(["O", "0", "I", "l", "1"]);
  const WORDS = `abacate abajur abelha abrigo açude agulha alface algodão alicate almofada altar amarelo amora anel antena antigo árvore areia armário arquivo asfalto atleta aurora avião azulejo baunilha beleza biblioteca bicicleta bolacha bosque botão brinquedo cadeira caderno café caminho camisa canário caneca caneta capivara caramelo carinho carteira castelo cebola cereja certeza chave chuva cidade cinema ciranda cobertor cozinha coragem coruja cuidado dado dança desenho destino diamante domingo doce dragão duende edifício elefante energia escada escola escudo estrela fábrica família farol fazenda feijão felicidade ferramenta festa figura floresta foguete folha fonte formiga fotografia janela jardim javali joaninha jornal laranja laser livro madeira magia mamão manteiga mapa máquina maracujá margarida mercado mesa mochila moeda montanha morango música navio neblina ninho notícia nuvem oceano oficina olho orvalho outono pacote palmeira panela papel parede parque pássaro passeio pedra peixe perfume persiana piano planeta planta ponte praia presente primavera projeto pulso quadro queijo quilômetro quintal rádio raiz receita relógio retrato rio robô roupa sabiá sabedoria sapato segredo sorriso teclado telefone tesouro tigela tomate torneio trabalho trem triângulo universo vacina varanda vela viagem vitória violão vitrine xadrez xícara zabumba zíper`.split(/\s+/);

  function secureRandomInt(max) {
    if (!Number.isSafeInteger(max) || max < 1 || max > 0x100000000) {
      throw new RangeError("O limite aleatório precisa ser um inteiro positivo válido.");
    }
    const cryptoApi = globalThis.crypto;
    if (!cryptoApi || typeof cryptoApi.getRandomValues !== "function") {
      throw new Error("Este navegador não oferece geração criptográfica segura.");
    }
    const range = 0x100000000;
    const limite = range - (range % max);
    const valor = new Uint32Array(1);
    do {
      cryptoApi.getRandomValues(valor);
    } while (valor[0] >= limite);
    return valor[0] % max;
  }

  function choose(list, randomInt) {
    return list[randomInt(list.length)];
  }

  function buildGroups(options) {
    const groups = [];
    if (options.lowercase) groups.push("abcdefghijklmnopqrstuvwxyz".split(""));
    if (options.uppercase) groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
    if (options.numbers) groups.push("0123456789".split(""));
    if (options.symbols) {
      const typed = String(options.customSymbols || "").trim();
      const symbols = Array.from(new Set((typed || DEFAULT_SYMBOLS).split(""))).filter(
        (character) => !/[A-Za-z0-9\s]/.test(character),
      );
      if (!symbols.length) throw new Error("Informe ao menos um símbolo válido.");
      groups.push(symbols);
    }
    if (options.excludeAmbiguous) {
      for (let index = 0; index < groups.length; index += 1) {
        groups[index] = groups[index].filter((character) => !AMBIGUOUS.has(character));
      }
      if (groups.some((group) => group.length === 0)) {
        throw new Error("A exclusão de caracteres parecidos deixou uma categoria vazia.");
      }
    }
    return groups;
  }

  function generatePassword(options, randomInt = secureRandomInt) {
    if (!Number.isInteger(options.length) || options.length < 1) {
      throw new Error("Informe um comprimento válido.");
    }
    const groups = buildGroups(options);
    if (!groups.length) throw new Error("Selecione pelo menos uma categoria de caracteres.");
    if (options.length < groups.length) {
      throw new Error("O comprimento precisa permitir ao menos um caractere por categoria.");
    }

    const alphabet = Array.from(new Set(groups.flat()));
    if (options.noDuplicates && options.length > alphabet.length) {
      throw new Error(`Com essas opções, o máximo sem repetir caracteres é ${alphabet.length}.`);
    }

    const result = groups.map((group) => choose(group, randomInt));
    if (options.noDuplicates) {
      const remaining = alphabet.filter((character) => !result.includes(character));
      while (result.length < options.length) {
        const index = randomInt(remaining.length);
        result.push(remaining.splice(index, 1)[0]);
      }
    } else {
      while (result.length < options.length) result.push(choose(alphabet, randomInt));
    }

    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = randomInt(index + 1);
      [result[index], result[other]] = [result[other], result[index]];
    }
    return { value: result.join(""), alphabetSize: alphabet.length };
  }

  function generatePassphrase(options, randomInt = secureRandomInt) {
    const count = Number(options.wordCount);
    if (!Number.isInteger(count) || count < 3 || count > 16) {
      throw new Error("Escolha entre 3 e 16 palavras.");
    }
    const words = [];
    for (let index = 0; index < count; index += 1) {
      let word = choose(WORDS, randomInt);
      if (options.capitalize) word = word[0].toLocaleUpperCase("pt-BR") + word.slice(1);
      words.push(word);
    }
    let value = words.join(options.separator ?? "-");
    if (options.appendNumber) value += `${options.separator ?? "-"}${String(randomInt(1000)).padStart(3, "0")}`;
    return { value, wordCount: count, wordListSize: WORDS.length };
  }

  function generatePin(length, noDuplicates, randomInt = secureRandomInt) {
    if (!Number.isInteger(length) || length < 4 || length > 12) {
      throw new Error("O PIN deve ter entre 4 e 12 dígitos.");
    }
    const digits = "0123456789".split("");
    if (noDuplicates && length > digits.length) {
      throw new Error("Um PIN sem repetição pode ter no máximo 10 dígitos.");
    }
    const result = [];
    while (result.length < length) {
      if (noDuplicates) {
        const available = digits.filter((digit) => !result.includes(digit));
        result.push(choose(available, randomInt));
      } else {
        result.push(choose(digits, randomInt));
      }
    }
    return { value: result.join(""), alphabetSize: 10 };
  }

  function estimateStrength(bits) {
    const value = Number.isFinite(bits) ? Math.max(0, bits) : 0;
    if (value < 40) return { label: "Fraca", level: "weak", bits: value };
    if (value < 70) return { label: "Média", level: "medium", bits: value };
    return { label: "Forte", level: "strong", bits: value };
  }

  return {
    AMBIGUOUS,
    DEFAULT_SYMBOLS,
    WORDS,
    buildGroups,
    estimateStrength,
    generatePassword,
    generatePassphrase,
    generatePin,
    secureRandomInt,
  };
});
