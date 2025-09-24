import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";
import { verify as argonVerify } from "@node-rs/argon2";
import db from "./db";
import User from "@/models/User";
import { Types } from "mongoose";

type UserLean = {
  _id: Types.ObjectId;
  username: string;
  passwordHash: string;
  role: "admin" | "analyst";
};

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login"
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Kullanici", type: "text" },
        password: { label: "Sifre", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }
        await db();
        const user = (await User.findOne({ username: credentials.username, active: true }).lean()) as UserLean | null;
        if (!user) return null;
        const ok = await argonVerify(user.passwordHash, credentials.password);
        if (!ok) return null;
        return {
          id: String(user._id),
          name: user.username,
          role: user.role
        } as any;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.sub;
      }
      return session;
    }
  }
};

