import { oauthProviderAuthServerMetadata } from "@better-auth/oauth-provider";
import { auth } from "@/lib/auth";

// RFC 8414: yetkilendirme sunucusu bilgileri (issuer = /api/auth)
export const GET = oauthProviderAuthServerMetadata(auth);
