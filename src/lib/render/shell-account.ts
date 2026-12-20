import "server-only";
import { readSection } from "@/lib/sections";

/**
 * /account, /account/login, /account/register (shell area). The store uses Shopify customer accounts: these URLs land
 * on the hosted "Sign in" page, a full document of its own (no theme header/footer). Built by scripts/prepare.py
 * (build_shell_account) from the captured page; served as is.
 */
export function accountResponse(): Response {
  return new Response(readSection("_shell_account.html"), { headers: { "content-type": "text/html; charset=utf-8" } });
}
