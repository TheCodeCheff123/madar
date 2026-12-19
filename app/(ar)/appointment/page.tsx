import type { Metadata } from "next";
import { Booking } from "@/components/Booking";
import { Footer } from "@/components/Footer";
import { BOOKING } from "@/lib/content";

export const metadata: Metadata = { title: BOOKING.title.ar, alternates: { languages: { ar: "/appointment", en: "/en/appointment" } } };

export default function Page() {
  return (
    <>
      <section className="booking-page">
        <div className="booking-intro">
          <h1>{BOOKING.title.ar}</h1>
          <p className="lead">{BOOKING.intro.ar}</p>
        </div>
        <Booking locale="ar" />
      </section>
      <Footer locale="ar" />
    </>
  );
}
