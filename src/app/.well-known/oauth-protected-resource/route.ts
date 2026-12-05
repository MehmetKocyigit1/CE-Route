import { auth } from "@/lib/auth";

// RFC 9728: MCP sunucusunun hangi yetkilendirme sunucusunu kullandığını söyler (Better Auth üretir)
export const GET = (req: Request) => auth.handler(req);
