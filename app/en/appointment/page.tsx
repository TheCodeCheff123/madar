import type { Metadata } from "next";
import { Booking } from "@/components/Booking";
import { Footer } from "@/components/Footer";
import { BOOKING } from "@/lib/content";

export const metadata: Metadata = { title: BOOKING.title.en, alternates: { languages: { ar: "/appointment", en: "/en/appointment" } } };

export default function Page() {
  return (
    <>
      <section className="booking-page">
        <div className="booking-intro">
          <h1>{BOOKING.title.en}</h1>
          <p className="lead">{BOOKING.intro.en}</p>
        </div>
        <Booking locale="en" />
      </section>
      <Footer locale="en" />
    </>
  );
}
