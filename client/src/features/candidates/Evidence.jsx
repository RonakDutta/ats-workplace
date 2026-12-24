import React from "react";
import Highlight from "../../components/Highlight";

/** Each matched skill with the line of the resume that shows it. */
export default function Evidence({ skills, evidence }) {
  if (skills.length === 0) {
    return <p className="text-muted">None of the skills in the job description were found.</p>;
  }

  return (
    <dl className="space-y-4 print:space-y-1.5">
      {skills.map((skill) => {
        const quote = evidence?.find((item) => item.skill === skill)?.quote;
        return (
          <div key={skill} className="grid gap-x-6 sm:grid-cols-[9rem_minmax(0,1fr)] break-inside-avoid">
            <dt className="font-semibold">{skill}</dt>
            <dd className="font-serif text-muted break-words">
              {quote ? <Highlight text={quote} words={[skill]} /> : "Found in the resume"}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
