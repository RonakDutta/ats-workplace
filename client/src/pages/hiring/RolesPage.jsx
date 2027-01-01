import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MoreHorizontal, Plus } from "lucide-react";
import Initials from "../../components/Initials";
import { ScoreMeter } from "../../components/Score";
import Legend from "../../components/charts/Legend";
import { SplitLine } from "../../components/charts/SplitBar";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import { ButtonLink, IconButton } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import { SearchInput, Select } from "../../components/ui/Field";
import Menu from "../../components/ui/Menu";
import { ClickableRow, Table, Td, Th } from "../../components/ui/Table";
import RoleMenuItems from "../../features/role/RoleMenuItems";
import useLoad from "../../hooks/useLoad";
import { decisionParts } from "../../lib/candidates";
import { formatDate, plural } from "../../lib/format";
import { getAllRoles } from "../../services/api";

const ROLE_SORTS = {
  newest: { label: "Newest", compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  review: { label: "Most to review", compare: (a, b) => b.new_count - a.new_count },
  name: { label: "Name", compare: (a, b) => a.title.localeCompare(b.title) },
};

/** Every role, and how far its candidates are. */
export default function RolesPage() {
  const { data: roles, failed, retry } = useLoad(getAllRoles);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  if (!roles) return <PageStatus title="Roles" failed={failed} what="your roles" onRetry={retry} />;

  const term = query.trim().toLowerCase();
  const visible = roles.filter(({ title }) => title.toLowerCase().includes(term)).sort(ROLE_SORTS[sort].compare);
  const action = (
    <ButtonLink to="/roles/new" variant="primary">
      <Plus className="size-4" />
      New role
    </ButtonLink>
  );

  return (
    <Page>
      <PageHeader title="Roles" intro="Each role ranks its own resumes." actions={roles.length > 0 && action} />
      {roles.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <SearchInput label="Find a role" value={query} onChange={(event) => setQuery(event.target.value)} className="flex-1 min-w-44 sm:max-w-72" />
          <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort by">
            {Object.entries(ROLE_SORTS).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          <div className="w-full @3xl:w-auto @3xl:ml-auto">
            <Legend items={decisionParts(() => 0)} />
          </div>
        </div>
      )}
      <Card flush>
        {roles.length === 0 ? (
          <EmptyState title="No roles yet" description="A role is a job description plus the resumes you got for it." action={action} />
        ) : visible.length === 0 ? (
          <EmptyState title="No role is called that" description="Try a shorter word." />
        ) : (
          <RolesTable roles={visible} />
        )}
      </Card>
    </Page>
  );
}

function RolesTable({ roles }) {
  const navigate = useNavigate();
  return (
    <Table>
      <thead>
        <tr>
          <Th>Role</Th>
          <Th className="hidden @lg:table-cell w-24">To review</Th>
          <Th className="hidden @2xl:table-cell w-52">Decisions</Th>
          <Th className="hidden @3xl:table-cell w-36">Average score</Th>
          <Th className="hidden @4xl:table-cell w-32">Added</Th>
          <Th className="w-12 px-1">
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {roles.map((role) => {
          const pipeline = role.candidate_count > 0 ? <SplitLine parts={decisionParts((id) => role[`${id}_count`])} className="grow-x h-3" /> : <span className="text-faint">–</span>;
          return (
            <ClickableRow key={role.id} onOpen={() => navigate(`/roles/${role.id}`)}>
              <Td className="max-w-0 @max-lg:w-full">
                <span className="flex items-center gap-3">
                  <Initials name={role.title} />
                  <span className="min-w-0">
                    <Link to={`/roles/${role.id}`} className="block @lg:truncate break-words font-medium group-hover:text-accent">
                      {role.title}
                    </Link>
                    <span className="block @lg:truncate text-[13px] text-faint">
                      {plural(role.candidate_count, "candidate")}
                      <span className="@lg:hidden">, {role.new_count} to review</span>
                    </span>
                  </span>
                </span>
                {role.candidate_count > 0 && <div className="@2xl:hidden mt-1.5">{pipeline}</div>}
              </Td>
              <Td className="hidden @lg:table-cell tabular-nums">{role.new_count > 0 ? <span className="font-semibold">{role.new_count}</span> : <span className="text-faint">0</span>}</Td>
              <Td className="hidden @2xl:table-cell">{pipeline}</Td>
              <Td className="hidden @3xl:table-cell">{role.average_score == null ? <span className="text-faint">–</span> : <ScoreMeter value={role.average_score} />}</Td>
              <Td className="hidden @4xl:table-cell text-faint whitespace-nowrap">{formatDate(role.created_at)}</Td>
              <Td className="px-1 py-1">
                <Menu width={176} trigger={(props) => <IconButton {...props} icon={MoreHorizontal} label={`Actions for ${role.title}`} />}>
                  <RoleMenuItems role={role} candidateCount={role.candidate_count} />
                </Menu>
              </Td>
            </ClickableRow>
          );
        })}
      </tbody>
    </Table>
  );
}
