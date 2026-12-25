import React from "react";
import Highlight from "../../components/Highlight";

/** Each matched skill with the line of the resume that shows it. */
export default function Evidence({ skills, evidence }) {
  if (skills.length === 0) {
    return <p className="text-muted">None of the skills in the job description were found.</p>;
  }

  return (
    <dl className="border-t border-line">
      {skills.map((skill) => {
        const quote = evidence?.find((item) => item.skill === skill)?.quote;
        return (
          <div key={skill} className="grid gap-x-5 gap-y-0.5 py-2.5 border-b border-line @md:grid-cols-[8.5rem_minmax(0,1fr)] break-inside-avoid print:py-1">
            <dt className="font-semibold">{skill}</dt>
            <dd className="text-muted break-words">
              {quote ? <Highlight text={quote} marks={[{ words: [skill], tone: "tone-green" }]} /> : "Found in the resume"}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
