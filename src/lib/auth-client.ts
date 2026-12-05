import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { createAuthClient } from "better-auth/react";

// oauthProviderClient: giriş ve izin sayfalarında OAuth akışını sürdürür (uzak MCP)
export const authClient = createAuthClient({ plugins: [oauthProviderClient()] });
