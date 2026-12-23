import assert from "node:assert/strict";
import { test } from "node:test";
import { createTicket, isValidDownload, readTicket, signDownload } from "./signing.ts";

const SECRET = "segredo-de-teste";
const ticket = { id: "abc", expires: 2_000, files: [{ name: "TCC versão final 📄.pdf", size: 10 }] };

test("autorização: ida e volta, inclusive com acentos e emoji", async () => {
  assert.deepEqual(await readTicket(SECRET, await createTicket(SECRET, ticket), 1_000), ticket);
});

test("autorização: recusa vencida, adulterada, de outro segredo ou malformada", async () => {
  const value = await createTicket(SECRET, ticket);
  const [payload, signature] = value.split(".");
  const forged = btoa(JSON.stringify({ ...ticket, files: [{ name: "a.pdf", size: 1e9 }] })).replaceAll("=", "");
  assert.equal(await readTicket(SECRET, value, 2_000), null);
  assert.equal(await readTicket("outro", value, 1_000), null);
  for (const bad of ["", ".", "a.b", "a.!!", `${forged}.${signature}`, `${payload}.`, `${value}.x`, payload]) {
    assert.equal(await readTicket(SECRET, bad, 1_000), null, bad);
  }
});

test("download: só vale para o arquivo e o prazo assinados", async () => {
  const url = new URL(await signDownload(SECRET, "abc/0", 2_000), "https://exemplo.com");
  const signature = url.searchParams.get("s")!;
  assert.equal(url.pathname, "/api/arquivos/abc/0");
  assert.ok(await isValidDownload(SECRET, "abc/0", "2000", signature, 1_000));
  assert.ok(!(await isValidDownload(SECRET, "abc/0", "2000", signature, 2_000)));
  assert.ok(!(await isValidDownload(SECRET, "abc/1", "2000", signature, 1_000)));
  assert.ok(!(await isValidDownload(SECRET, "abc/0", "9000", signature, 1_000)));
  assert.ok(!(await isValidDownload(SECRET, "abc/0", "2000", "", 1_000)));
});

test("assinatura de upload não serve para download", async () => {
  const [payload, signature] = (await createTicket(SECRET, ticket)).split(".");
  assert.ok(!(await isValidDownload(SECRET, payload, "2000", signature, 1_000)));
});
