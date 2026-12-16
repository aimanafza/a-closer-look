import { requireHost } from "@/lib/auth";

export const metadata = { title: "Host dashboard" };

export default async function HostHome() {
  const { user, role, supabase } = await requireHost();
  const { data: artworks } = await supabase
    .from("artworks")
    .select("id, title, artist, status")
    .order("updated_at", { ascending: false });

  return (
    <main className="mx-auto max-w-[1240px] px-5 py-10">
      <p className="eyebrow mb-2">
        Signed in as {user.email} · {role}
      </p>
      <h1 className="display-l mb-8">Artworks</h1>
      {!artworks?.length ? (
        <p className="text-muted">No artworks yet. Adding from a Met ID arrives in Milestone 4.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {artworks.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-4">
              <div>
                <p className="text-[13px] font-semibold">{a.artist}</p>
                <p className="text-[13px] text-muted">{a.title}</p>
              </div>
              <span className="border border-line px-2 py-1 text-[12px] font-medium capitalize">{a.status}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
