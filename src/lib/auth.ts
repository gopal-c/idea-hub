import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      role?: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
    };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email?.endsWith("@valueaddsofttech.com")) {
        return false;
      }
      const adminEmail = process.env.ADMIN_EMAIL;
      const role = user.email === adminEmail ? "admin" : "member";
      await sql`
        INSERT INTO users (email, name, avatar_url, role)
        VALUES (${user.email}, ${user.name}, ${user.image}, ${role})
        ON CONFLICT (email) DO UPDATE
        SET name = EXCLUDED.name, avatar_url = EXCLUDED.avatar_url
      `;
      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        const [dbUser] = await sql`
          SELECT id, role FROM users WHERE email = ${session.user.email}
        `;
        if (dbUser) {
          session.user.id = dbUser.id;
          session.user.role = dbUser.role;
        }
      }
      return session;
    },
  },
});
