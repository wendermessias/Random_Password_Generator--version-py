const test = require("node:test");
const assert = require("node:assert/strict");
const {
  WORDS,
  estimateStrength,
  generatePassword,
  generatePassphrase,
  generatePin,
  secureRandomInt,
} = require("../web/password-tools.js");

function cyclingRandom() {
  let value = 0;
  return (max) => {
    const result = value % max;
    value += 1;
    return result;
  };
}

test("senha inclui cada categoria marcada e respeita o comprimento", () => {
  const result = generatePassword(
    { length: 24, lowercase: true, uppercase: true, numbers: true, symbols: true },
    cyclingRandom(),
  );
  assert.equal(result.value.length, 24);
  assert.match(result.value, /[a-z]/);
  assert.match(result.value, /[A-Z]/);
  assert.match(result.value, /[0-9]/);
  assert.match(result.value, /[!@#$%&*+\-_?]/);
});

test("opção de excluir parecidos remove todos os caracteres configurados", () => {
  const result = generatePassword(
    { length: 48, lowercase: true, uppercase: true, numbers: true, symbols: false, excludeAmbiguous: true },
    cyclingRandom(),
  );
  assert.equal(result.value.length, 48);
  assert.doesNotMatch(result.value, /[O0Il1]/);
});

test("senha sem repetição não repete caracteres", () => {
  const result = generatePassword(
    { length: 24, lowercase: true, uppercase: false, numbers: true, symbols: false, noDuplicates: true },
    cyclingRandom(),
  );
  assert.equal(new Set(result.value).size, result.value.length);
});

test("senha rejeita categorias vazias e comprimentos impossíveis", () => {
  assert.throws(() => generatePassword({ length: 12 }), /Selecione pelo menos uma categoria/);
  assert.throws(
    () => generatePassword({ length: 50, lowercase: true, noDuplicates: true }),
    /máximo sem repetir/,
  );
});

test("frase-senha contém o número escolhido de palavras e número opcional", () => {
  const result = generatePassphrase(
    { wordCount: 5, separator: "-", capitalize: false, appendNumber: true },
    cyclingRandom(),
  );
  const partes = result.value.split("-");
  assert.equal(partes.length, 6);
  assert.ok(partes.slice(0, 5).every((word) => WORDS.includes(word)));
  assert.match(partes[5], /^\d{3}$/);
});

test("frase-senha aceita maiúsculas e separador personalizado", () => {
  const result = generatePassphrase(
    { wordCount: 4, separator: ".", capitalize: true, appendNumber: false },
    cyclingRandom(),
  );
  assert.equal(result.value.split(".").length, 4);
  assert.ok(result.value.split(".").every((word) => word[0] === word[0].toLocaleUpperCase("pt-BR")));
});

test("PIN mantém zeros iniciais e pode evitar dígitos repetidos", () => {
  assert.equal(generatePin(6, false, () => 0).value, "000000");
  const unique = generatePin(10, true, cyclingRandom()).value;
  assert.equal(unique.length, 10);
  assert.equal(new Set(unique).size, 10);
});

test("PIN sem repetição rejeita mais de dez dígitos", () => {
  assert.throws(() => generatePin(12, true), /no máximo 10/);
});

test("estimativa de força classifica níveis e mantém bits", () => {
  assert.equal(estimateStrength(32).level, "weak");
  assert.equal(estimateStrength(55).level, "medium");
  assert.equal(estimateStrength(90).level, "strong");
  assert.equal(estimateStrength(55).bits, 55);
});

test("inteiro criptográfico fica no intervalo solicitado", () => {
  for (let index = 0; index < 100; index += 1) {
    const value = secureRandomInt(7);
    assert.ok(value >= 0 && value < 7);
  }
});
