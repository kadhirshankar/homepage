// Next handles Link and router.push. Native URLs need the mount point explicitly.
export const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function route(pathname) {
  return pathname.slice(base.length).replace(/\/+$/, "") || "/";
}
