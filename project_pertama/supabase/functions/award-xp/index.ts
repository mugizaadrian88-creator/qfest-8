import { createClient } from "npm:@supabase/supabase-js@2";
import { parseFragment } from "npm:parse5@7.2.1";

type HtmlNode = {
  nodeName: string;
  tagName?: string;
  value?: string;
  attrs?: Array<{ name: string; value: string }>;
  childNodes?: HtmlNode[];
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MISSION_IDS = new Set([
  "heading",
  "paragraph",
  "image",
  "link",
  "button",
  "list",
]);

function elements(root: HtmlNode, tagName: string): HtmlNode[] {
  const matches: HtmlNode[] = [];
  for (const child of root.childNodes ?? []) {
    if (child.tagName === tagName) matches.push(child);
    matches.push(...elements(child, tagName));
  }
  return matches;
}

function textContent(node: HtmlNode): string {
  if (node.nodeName === "#text") return node.value ?? "";
  return (node.childNodes ?? []).map(textContent).join("");
}

function attribute(node: HtmlNode, name: string): string {
  return node.attrs?.find((item) => item.name === name)?.value ?? "";
}

function hasDirectChildren(node: HtmlNode, tagName: string, minimum: number): boolean {
  return (node.childNodes ?? []).filter((child) => child.tagName === tagName).length >= minimum;
}

function validateMission(missionId: string, code: string): boolean {
  const document = parseFragment(code) as unknown as HtmlNode;
  const text = (node: HtmlNode) => textContent(node).trim();

  switch (missionId) {
    case "heading":
      return elements(document, "h1").some((node) => /halo\s+qfest/i.test(text(node))) &&
        elements(document, "h2").some((node) => text(node).length > 0);
    case "paragraph":
      return elements(document, "p").filter((node) => text(node).length > 0).length >= 2 &&
        elements(document, "p").some((node) =>
          elements(node, "strong").some((strong) => text(strong).length > 0)
        );
    case "image":
      return elements(document, "img").some((node) =>
        /^assets\/kereta\.svg$/i.test(attribute(node, "src").trim()) &&
        attribute(node, "alt").trim().length >= 3 &&
        Number.parseInt(attribute(node, "width"), 10) === 200
      );
    case "link":
      return elements(document, "a").some((node) =>
        text(node).length > 0 &&
        /^https?:\/\/id\.wikipedia\.org\/wiki\/HTML\/?$/i.test(attribute(node, "href").trim()) &&
        /apa\s+itu\s+html\??/i.test(text(node)) &&
        attribute(node, "target") === "_blank"
      );
    case "button": {
      const buttons = elements(document, "button").filter((node) => text(node).length > 0);
      return buttons.length >= 2 &&
        buttons.some((node) => /daftar\s+sekarang/i.test(text(node)));
    }
    case "list": {
      const listItems = elements(document, "li");
      return elements(document, "ul").some((node) => hasDirectChildren(node, "li", 3)) &&
        elements(document, "ol").some((node) => hasDirectChildren(node, "li", 3)) &&
        listItems.length > 0 &&
        listItems.every((node) => text(node).length > 0);
    }
    default:
      return false;
  }
}

function respond(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function defaultKey(name: string): string | null {
  const value = Deno.env.get(name);
  if (!value) return null;
  try {
    const keys = JSON.parse(value) as Record<string, string>;
    return keys.default ?? null;
  } catch {
    console.error(`Supabase injected key map ${name} is invalid JSON.`);
    return null;
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return respond(405, { error: "Method not allowed." });
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return respond(401, { error: "Sign-in is required." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = defaultKey("SUPABASE_PUBLISHABLE_KEYS");
  const serviceRoleKey = defaultKey("SUPABASE_SECRET_KEYS");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Missing Supabase-injected environment configuration for award-xp.");
    return respond(500, { error: "XP service is not configured." });
  }

  const token = authorization.slice("Bearer ".length);
  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) {
    return respond(401, { error: "Sign-in is required." });
  }

  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return respond(400, { error: "Invalid JSON request body." });
  }
  if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
    return respond(400, { error: "Invalid HTML Express submission." });
  }
  const payload = parsedBody as Record<string, unknown>;
  const missionId = payload.missionId;
  const code = payload.code;

  if (
    typeof missionId !== "string" ||
    !MISSION_IDS.has(missionId) ||
    typeof code !== "string" ||
    code.length > 12000
  ) {
    return respond(400, { error: "Invalid HTML Express submission." });
  }
  if (!validateMission(missionId, code)) {
    return respond(422, { error: "The submitted HTML does not pass this mission." });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error: insertError } = await admin.from("xp_ledger").insert({
    user_id: authData.user.id,
    event_key: `html-express:${missionId}`,
    event_type: `html_express.${missionId}`,
    xp_amount: 20,
    metadata: { mission_id: missionId },
  });

  if (insertError?.code === "23505") {
    return respond(200, { awarded: false, xp: 20, reason: "already_awarded" });
  }
  if (insertError) {
    console.error("Failed to record an XP milestone:", insertError.message);
    return respond(500, { error: "Could not record this XP milestone." });
  }

  return respond(200, { awarded: true, xp: 20 });
});
