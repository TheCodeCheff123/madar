import { GoLink } from "@/components/Transition";
import { href, UI } from "@/lib/content";

export default function NotFound() {
  return (
    <section className="missing">
      <h1>{UI.notFound.en}</h1>
      <p className="lead">{UI.notFoundBody.en}</p>
      <GoLink className="button" href={href("en", "/")}>{UI.backHome.en}</GoLink>
    </section>
  );
}
