import type { NextConfig } from "next";

// These school routes perform session, tenant, enrollment and revocation
// checks at request time. Keep both HTML/Flight and partial route-shell
// prefetches out of browser and shared HTTP caches. Authorization remains
// mandatory in the page and API handlers; headers do not grant access.
const privateSchoolRouteHeaders = [
  {
    key: "Cache-Control",
    value: "private, no-cache, no-store, max-age=0, must-revalidate",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      ...[
        "/schools/:schoolId",
        "/schools/:schoolId.segments/:path*",
        "/schools/:schoolId/class-announcements",
        "/schools/:schoolId/class-announcements/:path*",
        "/schools/:schoolId/class-announcements.segments/:path*",
        "/schools/:schoolId/library",
        "/schools/:schoolId/library/:path*",
        "/schools/:schoolId/library.segments/:path*",
        "/schools/:schoolId/learning-assignments",
        "/schools/:schoolId/audit",
        "/schools/:schoolId/inbox",
        "/schools/:schoolId/inbox/:path*",
        "/schools/:schoolId/inbox.segments/:path*",
        "/schools/:schoolId/audit/:path*",
        "/schools/:schoolId/audit.segments/:path*",
        "/schools/:schoolId/learning-assignments/:path*",
        "/schools/:schoolId/learning-assignments.segments/:path*",
        "/schools/:schoolId/notices",
        "/schools/:schoolId/notices/:path*",
        "/schools/:schoolId/notices.segments/:path*",
        "/schools/:schoolId/trash",
        "/schools/:schoolId/trash.segments/:path*",
        "/platform/trash",
        "/platform/trash.segments/:path*",
      ].map((source) => ({ source, headers: privateSchoolRouteHeaders })),
      {
        source: "/schools/:schoolId/finance",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/finance.segments/:path*",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/my-fees",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/my-fees.segments/:path*",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/reports",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/reports.segments/:path*",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/my-lessons",
        headers: privateSchoolRouteHeaders,
      },
      {
        // Next.js 16 can fetch independently addressed route segments.
        source: "/schools/:schoolId/my-lessons.segments/:path*",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/result-preparation",
        headers: privateSchoolRouteHeaders,
      },
      {
        source: "/schools/:schoolId/result-preparation.segments/:path*",
        headers: privateSchoolRouteHeaders,
      },
    ];
  },
};

export default nextConfig;
