import { GoLink } from "@/components/Transition";
import { href, UI } from "@/lib/content";

export default function NotFound() {
  return (
    <section className="missing">
      <h1>{UI.notFound.ar}</h1>
      <p className="lead">{UI.notFoundBody.ar}</p>
      <GoLink className="button" href={href("ar", "/")}>{UI.backHome.ar}</GoLink>
    </section>
  );
}
