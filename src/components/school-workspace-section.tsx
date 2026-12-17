import { Children, type ReactNode } from "react";

export function SchoolWorkspaceSection({
  id,
  title,
  description,
  index,
  children,
}: {
  id: string;
  title: string;
  description: string;
  index: string;
  children: ReactNode;
}) {
  const links = Children.toArray(children);
  if (links.length === 0) return null;

  return (
    <section className="school-hub-group" aria-labelledby={id}>
      <div className="school-hub-group-heading">
        <span className="school-hub-index" aria-hidden="true">
          {index}
        </span>
        <div>
          <h2 id={id}>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <ul className="school-hub-actions">
        {links.map((link, position) => (
          <li key={position}>{link}</li>
        ))}
      </ul>
    </section>
  );
}
