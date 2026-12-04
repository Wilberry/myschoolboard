import {
  provisionSchoolMembership,
  AccountProvisioningError,
} from "@/src/modules/provisioning/account-provisioning-service";

function trustedMutationOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const trusted = process.env.BETTER_AUTH_URL;
  if (!trusted) return false;
  if (!origin) return false;
  if (origin === trusted) return true;
  try {
    const trustedUrl = new URL(trusted);
    return (
      origin ===
      `${trustedUrl.protocol}//127.0.0.1:${trustedUrl.port || (trustedUrl.protocol === "https:" ? "443" : "80")}`
    );
  } catch {
    return false;
  }
}

function response(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ schoolId: string }> },
) {
  if (!trustedMutationOrigin(request))
    return response({ error: "Invalid origin" }, 403);
  try {
    const { schoolId } = await context.params;
    const result = await provisionSchoolMembership(
      schoolId,
      await request.json(),
      "platform",
    );
    return response({ provisioned: result }, 201);
  } catch (error) {
    if (error instanceof SyntaxError)
      return response({ error: "Invalid request" }, 400);
    if (error instanceof AccountProvisioningError) {
      if (error.code === "UNAUTHENTICATED")
        return response({ error: "Unauthorized" }, 401);
      if (error.code === "FORBIDDEN" || error.code === "NOT_FOUND")
        return response({ error: "Not found" }, 404);
      if (error.code === "INVALID_INPUT")
        return response({ error: "Invalid request" }, 400);
      if (error.code === "CONFLICT")
        return response({ error: "Conflict" }, 409);
      return response({ error: "Account provisioning unavailable" }, 503);
    }
    return response({ error: "Request could not be completed" }, 500);
  }
}
