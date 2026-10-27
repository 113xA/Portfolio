import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-api-guard"
import { getSiteUrl } from "@/lib/site-config"
import { getAdminConfigPath } from "@/lib/admin-auth"
import { getPortfolioDbPath } from "@/lib/portfolio-db"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  const denied = requireAdmin(request)
  if (denied) return denied

  return NextResponse.json({
    siteUrl: getSiteUrl(),
    adminConfigPath: getAdminConfigPath(),
    portfolioDbPath: getPortfolioDbPath(),
  })
}
