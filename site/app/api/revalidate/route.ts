import { parseBody } from "next-sanity/webhook";
import { revalidateTag } from "next/cache";
import { type NextRequest } from "next/server";

/// Called by a Sanity GROQ webhook (projection `{_type}`) whenever a document
/// is created, updated or deleted. See "How publishing reaches the site" in
/// the README.
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    console.error("SANITY_REVALIDATE_SECRET is not set");
    return Response.json({ message: "Missing secret" }, { status: 500 });
  }

  let parsed: Awaited<ReturnType<typeof parseBody<{ _type?: unknown }>>>;
  try {
    // Verifies Sanity's signature header, then waits for Content Lake to be
    // consistent so the refetch after revalidation sees the new document.
    parsed = await parseBody<{ _type?: unknown }>(request, secret, true);
  } catch {
    // parseBody throws on a malformed signature header, and on a body that is
    // not JSON whether or not its signature was valid, so a throw cannot be
    // told apart from a forgery: refuse it.
    return Response.json({ message: "Invalid signature" }, { status: 401 });
  }

  const { isValidSignature, body } = parsed;
  if (isValidSignature !== true) {
    return Response.json({ message: "Invalid signature" }, { status: 401 });
  }

  const tag = body?._type;
  if (typeof tag !== "string" || tag.length === 0) {
    return Response.json({ message: "Missing _type" }, { status: 400 });
  }

  // A document's `_type` is the tag its queries carry (see
  // lib/sanity/sanity.endpoints.ts).
  // Next 16 requires a cache-life profile. `{ expire: 0 }` matches the old
  // one-argument behaviour: the next request blocks and renders fresh data.
  // The recommended "max" would serve one stale page first, so an editor who
  // publishes in Sanity and refreshes would still see their old content.
  revalidateTag(tag, { expire: 0 });

  return Response.json({ revalidated: true, tag, now: Date.now() });
}
