// The About page's staff, from the "About" page in Sanity (Pages > About, slug "about-staff").
//
// Each person is an "aboutMe" block in the page builder:
//   Team = their department, picked from a dropdown. roleByTeam below turns it into a role.
//   Bio  = their email (the form only allows 30 characters).
//   Name = their name. For a role the dropdown doesn't have, add it in parentheses:
//          "Aiswarya Aluru (Outreach Director)"

import { connection } from "next/server";
import { defineQuery } from "next-sanity";
import type { SanityImageSource } from "@sanity/image-url";
import { staffGroups, type StaffGroup } from "@/lib/about-data";
import { client } from "./client";
import { urlFor } from "./image";

const STAFF_QUERY = defineQuery(`
  *[_type == "page" && slug.current == "about-staff"][0]
    .pageBuilder[_type == "aboutMe"] { name, team, bio, profilePicture }
`);

type RawStaff = {
  name: string | null;
  team: string | null;
  bio: string | null;
  profilePicture: (SanityImageSource & { asset?: unknown }) | null;
};

// The role shown for each choice in the Team dropdown.
const roleByTeam: Record<string, string> = {
  "General Manager": "General Manager",
  "Office Manager": "Office Manager",
  Music: "Music Director",
  Programming: "Programming Director",
  "Computer Engineering": "Computer Engineer",
  Creative: "Creative Director",
  Media: "Media Director",
  Events: "Events Director",
  "News Broadcasting": "News Director",
  "Sports Broadcasting": "Sports Broadcasting Director",
  "Sports Marketing": "Sports Marketing Director",
  Audio: "Audio Director",
};

/** Splits "Aiswarya Aluru (Outreach Director)". With no parentheses, the role comes from Team. */
function nameAndRole({ name, team }: Pick<RawStaff, "name" | "team">) {
  const [, justName, customRole] = (name ?? "").match(/^([^(]*)(?:\(([^)]*)\))?/) ?? [];
  const department = team?.trim() ?? "";
  return {
    name: justName?.trim() ?? "",
    role: customRole?.trim() || roleByTeam[department] || department,
  };
}

// Which heading each role goes under, e.g. "MUSIC DIRECTOR" -> "Music".
const headingByRole = new Map(
  staffGroups.flatMap(({ heading, members }) => members.map(({ role }) => [role, heading] as const)),
);

// A role that isn't in about-data.ts gets a heading from its name: "Podcast Director" -> "Podcast".
// Managers have no heading.
function headingFor(role: string) {
  if (headingByRole.has(role.toUpperCase())) return headingByRole.get(role.toUpperCase());
  return /manager$/i.test(role) ? undefined : role.replace(/ director$/i, "");
}

/** Staff by department, in the order set in Sanity. Uses about-data.ts until the page is published. */
export async function getStaffGroups(): Promise<StaffGroup[]> {
  // Fetch at request time so published changes show up without a redeploy.
  await connection();
  const staff = await client.fetch<RawStaff[] | null>(STAFF_QUERY);
  if (!staff?.length) return staffGroups;

  const groups: StaffGroup[] = [];
  for (const person of staff) {
    const { bio, profilePicture } = person;
    const { name, role } = nameAndRole(person);
    const heading = headingFor(role);
    let group = groups.find((g) => g.heading === heading);
    if (!group) {
      group = { heading, members: [] };
      groups.push(group);
    }
    group.members.push({
      name,
      role: role.toUpperCase(),
      // Left off the card if the Bio has no email in it.
      email: bio?.match(/[^\s,]+@[^\s,]+/)?.[0] ?? "",
      // Twice the desktop card size (208x256).
      imageSrc: profilePicture?.asset
        ? urlFor(profilePicture).width(416).height(512).fit("crop").url()
        : undefined,
    });
  }
  return groups;
}

// Previous years: every published page named like "About 25-26", newest first.
const PAST_STAFF_QUERY = defineQuery(`
  *[_type == "page" && string::startsWith(name, "About ")] | order(name desc) {
    name,
    "staff": pageBuilder[_type == "aboutMe"] { _key, name, team }
  }
`);

export type PastStaffYear = {
  /** e.g. "25-26" */
  year: string;
  staff: { _key: string; name: string; role: string }[];
};

/** Names and roles for each previous year. Years with no staff are left out. */
export async function getPastStaff(): Promise<PastStaffYear[]> {
  await connection();
  const pages = await client.fetch<
    { name: string; staff: (Pick<RawStaff, "name" | "team"> & { _key: string })[] | null }[]
  >(PAST_STAFF_QUERY);
  return pages.flatMap(({ name, staff }) => {
    const year = name.match(/^About (\d{2}-\d{2})$/)?.[1];
    if (!year || !staff?.length) return [];
    return [{ year, staff: staff.map((person) => ({ _key: person._key, ...nameAndRole(person) })) }];
  });
}