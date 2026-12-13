import { NextRequest, NextResponse } from "next/server";

const TEAM_ACCOUNTS: Record<
  string,
  {
    password: string;
    user: {
      name: string;
      email: string;
      role: "Admin" | "Sales Manager" | "Sales Executive" | "Inventory Coordinator";
    };
  }
> = {
  "admin@proppulse.ai": {
    password: process.env.ADMIN_DEMO_PASSWORD || "password123",
    user: { name: "Neha Mehta", email: "admin@proppulse.ai", role: "Admin" },
  },
  "manager@proppulse.ai": {
    password: process.env.MANAGER_DEMO_PASSWORD || "password123",
    user: { name: "Aarav Patel", email: "manager@proppulse.ai", role: "Sales Manager" },
  },
  "sales@proppulse.ai": {
    password: process.env.SALES_DEMO_PASSWORD || "password123",
    user: { name: "Priya Shah", email: "sales@proppulse.ai", role: "Sales Executive" },
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const cleanEmail = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    const match = TEAM_ACCOUNTS[cleanEmail];
    if (match && match.password === password) {
      return NextResponse.json({ ok: true, user: match.user });
    }

    return NextResponse.json(
      { ok: false, error: "Invalid email or password" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}
