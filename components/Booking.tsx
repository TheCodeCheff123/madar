"use client";

import { useState, type FormEvent } from "react";
import { BOOKING as B, CONTACT_EMAIL, WATCHES, type Locale } from "@/lib/content";

const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, "");

export function Booking({ locale }: { locale: Locale }) {
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [done, setDone] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form), get = (k: string) => String(data.get(k) ?? "").trim();
    const next = { ...(get("name") ? {} : { name: B.errName[locale] }), ...(digits(get("phone")).length >= 8 ? {} : { phone: B.errPhone[locale] }) };
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) { (form.elements.namedItem(first) as HTMLElement).focus(); return; }
    const rows = (["name", "phone", "city", "watch", "note"] as const).filter((k) => get(k)).map((k) => `${B[k][locale]}: ${get(k)}`);
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(B.title[locale])}&body=${encodeURIComponent(rows.join("\n"))}`;
    setDone(true);
  };

  const field = (k: "name" | "phone") => ({ id: k, name: k, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <form className="booking" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="name">{B.name[locale]}</label>
        <input {...field("name")} autoComplete="name" />
        {errors.name && <p className="error" id="name-error">{errors.name}</p>}
      </div>
      <div className="field">
        <label htmlFor="phone">{B.phone[locale]}</label>
        <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" />
        {errors.phone && <p className="error" id="phone-error">{errors.phone}</p>}
      </div>
      <fieldset>
        <legend>{B.watch[locale]}</legend>
        <div className="choices">
          {WATCHES.map((w, i) => (
            <label key={w.slug} className="choice-watch" style={{ "--tone": w.tone, "--deep": w.deep } as React.CSSProperties}>
              <input type="radio" name="watch" value={w.name[locale]} defaultChecked={i === 0} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/art/watch-${w.slug}.webp`} alt="" />
              <span>{w.name[locale]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{B.city[locale]}</legend>
        <div className="choices choices-city">
          {B.cities.map((c, i) => (
            <label key={c.en}><input type="radio" name="city" value={c[locale]} defaultChecked={i === 0} /><span>{c[locale]}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="note">{B.note[locale]}</label>
        <textarea id="note" name="note" rows={3} />
      </div>
      <button className="button">{B.send[locale]}</button>
      <div role="status">
        {done && <p className="sent">{B.ready[locale]} <br />{B.fallback[locale]} <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a></p>}
      </div>
    </form>
  );
}
