import {
  provisionSchoolMembership,
  AccountProvisioningError,
} from "@/src/modules/provisioning/account-provisioning-service";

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
