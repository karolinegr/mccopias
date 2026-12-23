import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPhone, isValidEmail, isValidPhone, nationalPhone } from "./contact.ts";

test("telefone: remove código do país e zero do DDD", () => {
  for (const value of ["(53) 99999-1234", "+55 53 99999-1234", "5553999991234", "053 99999-1234", "+55 053 99999-1234"]) {
    assert.equal(nationalPhone(value), "53999991234", value);
  }
  assert.equal(nationalPhone("+55 53 3231-2526"), "5332312526");
  assert.equal(nationalPhone("555332312526"), "5332312526");
});

test("telefone: preserva o DDD 55", () => {
  assert.equal(nationalPhone("(55) 99999-1234"), "55999991234");
  assert.equal(nationalPhone("+55 55 99999-1234"), "55999991234");
  assert.equal(nationalPhone("(55) 3221-1234"), "5532211234");
  assert.equal(nationalPhone("(55) 99999-12345"), "55999991234"); // dígito a mais
});

test("telefone: digitado dígito a dígito com o código do país", () => {
  let shown = "";
  for (const key of "+5553999991234") shown = formatPhone(nationalPhone(shown + key));
  assert.equal(shown, "(53) 99999-1234");
});

test("telefone: validação", () => {
  for (const ok of ["53999991234", "5332312526"]) assert.ok(isValidPhone(ok), ok);
  for (const bad of ["", "539999", "539999912", "53399991234", "03999991234"]) assert.ok(!isValidPhone(bad), bad);
});

test("e-mail: aceita endereços comuns e recusa injeção", () => {
  for (const ok of ["maria@gmail.com", "maria.silva+loja@furg.br", "a_b-c@sub.exemplo.com.br", "o'neil@x.com"]) {
    assert.ok(isValidEmail(ok), ok);
  }
  for (const bad of ["a?bcc=evil@x.co", '"><script>x@a.b', "a@b.co,c@d.co", "a b@c.co", "a@b", "a..b@c.co", "a@-b.co", "a&b@c.co"]) {
    assert.ok(!isValidEmail(bad), bad);
  }
});
