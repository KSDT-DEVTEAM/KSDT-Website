import Image from "next/image";
import { aboutHeroImageSrc, type StaffMember } from "@/lib/about-data";
import { PastStaff } from "@/components/PastStaff";
import { SanityImage } from "@/components/SanityImage";
import { getStaffGroups } from "@/sanity/lib/staff";

// The site header, footer and streaming bar come from the root layout,
// so this page only renders the About content in between.
//
// Mobile is one column. Desktop (lg:) has a full-width hero photo, then the content in the same
// 1152px-wide container as the homepage, with the staff cards two per row.

function MailIcon() {
  return (
    <svg viewBox="0 0 14 12" aria-hidden="true" className="h-3 w-3.5 shrink-0 fill-none stroke-white lg:h-4 lg:w-5">
      <rect x="0.5" y="0.5" width="13" height="11" rx="1" />
      <path d="M0.5 1.5 7 7l6.5-5.5" />
    </svg>
  );
}

function StaffCard({ member }: { member: StaffMember }) {
  return (
    <li className="flex items-end gap-3 pl-4 lg:gap-8 lg:pl-0">
      <div className="relative grid h-36 w-28 shrink-0 place-items-center border border-white bg-neutral-700 lg:h-[267px] lg:w-[201px]">
        {member.imageSrc ? (
          <SanityImage
            src={member.imageSrc}
            alt={member.name}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 201px, 112px"
          />
        ) : (
          <p className="w-16 text-center text-xs text-black lg:text-lg/tight">photos coming soon...</p>
        )}
      </div>
      <div className="min-w-0 pb-2 lg:pb-0">
        <p className="font-mono text-ksdt-pink lg:text-lg">{member.role}</p>
        <p className="text-2xl/tight font-extralight lg:text-4xl/tight">{member.name}</p>
        {member.email && (
          <a
            href={`mailto:${member.email}`}
            className="mt-1 flex items-center gap-1.5 font-light lg:mt-2 lg:gap-2 lg:text-lg"
          >
            <MailIcon />
            {member.email}
          </a>
        )}
      </div>
    </li>
  );
}

export default async function Page() {
  const staffGroups = await getStaffGroups();

  return (
    <div className="pb-16 lg:pb-24">
      {/* Hero photo with the headline sitting over its bottom edge (full width on desktop). */}
      <div className="relative mt-2 aspect-[402/268] w-full bg-zinc-800 lg:mt-0 lg:aspect-[1280/580] lg:max-h-[75vh]">
        <Image
          src={aboutHeroImageSrc}
          alt=""
          fill
          priority
          className="object-cover lg:object-[center_30%]"
          sizes="(min-width: 1024px) 100vw, 448px"
        />
        {/* Darkens the bottom of the photo so the headline is easy to read. */}
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/70 to-transparent" />
        {/* Headline */}
        <div className="absolute inset-x-0 bottom-0 px-4 lg:mx-auto lg:max-w-[1152px] lg:px-8 lg:pb-7">
          <h1 className="text-5xl/tight font-light lg:text-7xl/tight">
            Fiercely Independent <span className="text-ksdt-pink">Since 1967.</span>
          </h1>
        </div>
      </div>

      <div className="px-4 lg:mx-auto lg:max-w-[1152px] lg:px-8">
        <section className="pt-8 lg:pt-12">
          <h2 className="text-2xl font-bold lg:text-4xl/[normal]">History</h2>
          <div className="mt-6 space-y-6 font-light lg:space-y-7 lg:text-lg">
            <p>
              KSDT Radio is UC San Diego’s{" "}
              <span className="text-ksdt-pink">independent, fully student-run radio station.</span>{" "}
              Established in 1967, KSDT originated out of a Pacific Beach garage, where a group of
              students broadcasted tunes using a low power signal.
            </p>
            <p>
              With the help of then Assistant Dean of Student Affairs Robert Topolovac, KSDT founders
              Don Bright and Jon Collins were awarded funding to establish a college radio station on
              UCSD.
            </p>
            <p>
              Over 60 years later, KSDT has over <span className="text-ksdt-pink">300 active interns</span>{" "}
              and DJs, and continues to thrive at the center of art, creativity, and music at UCSD.
            </p>
          </div>
        </section>

        <hr className="mt-10 border-white lg:mt-14 lg:border-t-2" />

        <section className="pt-8">
          <h2 className="text-2xl font-bold lg:text-4xl/[normal]">KSDT Staff</h2>
          {/* Desktop: one-person departments sit side by side, bigger ones take the full row. */}
          <div className="mt-6 flex flex-col gap-6 lg:mt-16 lg:grid lg:grid-cols-2 lg:gap-x-4 lg:gap-y-24">
            {staffGroups.map((group, i) => (
              <div key={group.heading ?? i} className={group.members.length > 1 ? "lg:col-span-2" : undefined}>
                {group.heading && (
                  <h3 className="mb-3 text-lg font-light lg:mb-6 lg:text-4xl/[normal]">{group.heading}</h3>
                )}
                <ul
                  className={`flex flex-col gap-3 lg:grid lg:gap-x-4 lg:gap-y-8 ${
                    group.members.length > 1 ? "lg:grid-cols-2" : ""
                  }`}
                >
                  {group.members.map((member) => (
                    <StaffCard key={`${member.name}-${member.role}`} member={member} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <PastStaff />
      </div>
    </div>
  );
}