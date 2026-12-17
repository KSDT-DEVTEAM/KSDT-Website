import { getPastStaff } from "@/sanity/lib/staff";

// Previous staff on the About page: one bar per year that opens to show names and roles.
// <details> handles opening and closing, so this needs no client-side JavaScript.

export async function PastStaff() {
  const years = await getPastStaff();
  if (!years.length) return null;

  return (
    <>
      <hr className="mt-10 border-white lg:mt-24 lg:border-t-2" />

      <section className="pt-8">
        <h2 className="text-2xl font-bold lg:text-4xl/[normal]">Previous KSDT Staff</h2>
        <div className="mt-6 flex flex-col gap-4 lg:mt-12 lg:gap-6">
          {years.map(({ year, staff }) => (
            <details key={year} className="group border border-white bg-black">
              <summary className="cursor-pointer list-none px-4 py-2 text-right text-lg font-light group-open:border-b group-open:border-white group-open:text-ksdt-pink lg:px-6 lg:py-3 lg:text-2xl [&::-webkit-details-marker]:hidden">
                {year}
              </summary>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-8 lg:px-12 lg:py-8">
                {staff.map(({ _key, name, role }) => (
                  <li key={_key} className="min-w-0">
                    <p className="font-mono text-xs text-ksdt-pink uppercase lg:text-sm">{role}</p>
                    <p className="text-lg/tight font-extralight lg:text-2xl/tight">{name}</p>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}