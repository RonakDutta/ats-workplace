import React, { useState } from "react";
import Highlight from "../../components/Highlight";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Segmented from "../../components/ui/Segmented";
import { Row, Table, Td, Th } from "../../components/ui/Table";

/** Every skill the job asks for, whether it was found, and the line that shows it. Gaps come first. */
export default function SkillsTable({ report }) {
  const [show, setShow] = useState("all");
  const rows = listSkills(report);
  const missing = rows.filter(({ found }) => !found).length;
  const visible = rows.filter(({ found }) => show === "all" || found === (show === "found"));

  return (
    <Card
      flush
      title="Skills the job asks for"
      aside={
        <Segmented
          label="Show skills"
          value={show}
          onChange={setShow}
          className="print:hidden"
          options={[
            { value: "all", label: "All", count: rows.length },
            { value: "missing", label: "Missing", count: missing },
            { value: "found", label: "Found", count: rows.length - missing },
          ]}
        />
      }
    >
      {visible.length === 0 ? (
        <EmptyState
          title={rows.length === 0 ? "No known skills in this job" : show === "missing" ? "Nothing is missing" : "None were found"}
          description={rows.length === 0 ? "The description names no skills we recognise." : undefined}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th className="@max-lg:w-full @lg:w-40">Skill</Th>
              <Th className="w-32">Status</Th>
              <Th className="hidden @2xl:table-cell w-28">Importance</Th>
              <Th className="hidden @lg:table-cell">Where it shows</Th>
            </tr>
          </thead>
          <tbody>
            {visible.map(({ skill, found, must, quote }) => (
              <Row key={skill}>
                <Td className="align-top">
                  <span className="font-medium">{skill}</span>
                  <span className="@2xl:hidden block text-[13px] text-faint">{must ? "Must have" : "Nice to have"}</span>
                  {quote && (
                    <span className="@lg:hidden block mt-1 text-[13px] text-muted">
                      <Quote text={quote} skill={skill} />
                    </span>
                  )}
                </Td>
                <Td className="align-top">
                  <Badge tone={found ? "tone-good" : must ? "tone-bad" : "tone-plain"} dot>
                    {found ? "Found" : "Missing"}
                  </Badge>
                </Td>
                <Td className="hidden @2xl:table-cell align-top text-muted whitespace-nowrap">{must ? "Must have" : "Nice to have"}</Td>
                <Td className="hidden @lg:table-cell align-top text-muted">
                  {quote ? <Quote text={quote} skill={skill} /> : found ? "On the resume" : <span className="text-faint">Not on the resume</span>}
                </Td>
              </Row>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}

function Quote({ text, skill }) {
  return <Highlight text={text} marks={[{ words: [skill], tone: "tone-good" }]} />;
}

function listSkills(report) {
  const quotes = new Map((report.evidence ?? []).map(({ skill, quote }) => [skill, quote]));
  const rows = (skills, found, must) => (skills ?? []).map((skill) => ({ skill, found, must, quote: quotes.get(skill) }));
  return [
    ...rows(report.missing_skills, false, true),
    ...rows(report.matched_skills, true, true),
    ...rows(report.missing_preferred, false, false),
    ...rows(report.matched_preferred, true, false),
  ];
}
