import React from "react";
import { Columns3, List } from "lucide-react";
import Segmented from "./Segmented";

const VIEWS = [
  { value: "list", label: "List", icon: List },
  { value: "board", label: "Board", icon: Columns3 },
];

export default function ViewToggle({ value, onChange }) {
  return <Segmented label="View" value={value} onChange={onChange} options={VIEWS} />;
}
