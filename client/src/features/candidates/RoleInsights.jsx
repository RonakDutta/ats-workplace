import React from "react";
import Showpiece from "../../components/Showpiece";
import { canBeMapped } from "../../lib/candidates";
import CandidateCharts from "./CandidateCharts";
import TalentMap from "./TalentMap";

/** How one role is going: the talent map, then the charts. */
export default function RoleInsights({ candidates }) {
  return (
    <div className="space-y-4">
      {canBeMapped(candidates).length > 1 && (
        <Showpiece>
          <h2 className="text-[17px] font-semibold">Talent map</h2>
          <p className="mb-3 text-[13px] text-faint">Score against experience. Every dot is a person, click one to open them.</p>
          <TalentMap candidates={candidates} />
        </Showpiece>
      )}
      <CandidateCharts candidates={candidates} />
    </div>
  );
}
