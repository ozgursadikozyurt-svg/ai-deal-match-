/**
 * Anahtar CRM v3.54.1 · 22 Aralık 2026 Anahtar CRM v3.48 — "Kim görür?" düğmesi (Ofise açık / Yalnız ben) */
import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { SURUM_GECMISI } from "../src/lib/surum";
import { KayitTemel } from "../src/lib/validation/kayit";
import { GorunurlukDugmesi } from "../demo/sahiplik";
import { ornekVeriyiKur, type Kayit } from "../demo/depo";
import { ac } from "./yardimci-arayuz";

const ornek = ornekVeriyiKur();

test("sürüm 3.48 kayıtlı", () => { assert.ok(SURUM_GECMISI.some((x) => x.surum === "3.48")); });

test("doğrulama: gorunurluk OFIS / OZEL kabul edilir, boş olabilir, başka değer reddedilir", () => {
  const sema = KayitTemel.shape.gorunurluk;
  assert.ok(sema, "alan şemada var");
  assert.equal(sema.safeParse("OZEL").success, true);
  assert.equal(sema.safeParse("OFIS").success, true);
  assert.equal(sema.safeParse(undefined).success, true);
  assert.equal(sema.safeParse("HERKES").success, false);
});

test("düğme: varsayılan 'Ofise açık'; dokununca 'Yalnız ben' kaydedilir, tekrar dokununca ofise döner", async () => {
  let k: Kayit = ornek.kayitlar[0];
  const kaydedilen: Kayit[] = [];
  const c: any = { d: { kayitlar: [k] }, guncelle() {}, kayitKaydet: (y: Kayit) => { kaydedilen.push(y); }, bildir() {}, ornekHatalari: [], git() {}, geri() {}, geriVar: false, sample: null };
  const e = await ac(React.createElement(GorunurlukDugmesi, { k }), c);
  assert.match(e.q("#gorunurluk-dugme")!.textContent!, /Ofise açık/);
  await e.tikla(e.q("#gorunurluk-dugme"));
  assert.equal(kaydedilen.at(-1)!.veri.gorunurluk, "OZEL");
  await e.kapat();
  k = kaydedilen.at(-1)!;
  const e2 = await ac(React.createElement(GorunurlukDugmesi, { k }), c);
  assert.match(e2.q("#gorunurluk-dugme")!.textContent!, /Yalnız ben/);
  await e2.tikla(e2.q("#gorunurluk-dugme"));
  assert.equal(kaydedilen.at(-1)!.veri.gorunurluk, "OFIS");
  await e2.kapat();
});
