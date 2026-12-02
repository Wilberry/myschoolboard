import { expect } from "vitest";
import { prisma } from "@/src/lib/db";
import { deliverModuleBatch, readModuleInbox } from "../module-inapp";

export async function drainDelivery(schoolId: string, ownerId: string) {
  for (let i = 0; i < 100; i++) {
    const batch = await deliverModuleBatch(schoolId, ownerId);
    expect(batch.failed).toBe(false);
    if (!batch.processed) return;
  }
  throw new Error("Synthetic delivery queue did not drain");
}

export async function exactDeliveries(
  schoolId: string,
  sourceType: string,
  sourceId: string,
  action: string,
  recipients: string[],
) {
  const sources = await prisma.schoolSourceEvent.findMany({
    where: { schoolId, sourceType, sourceId },
    select: { id: true, action: true },
  });
  expect(sources).toHaveLength(1);
  expect(sources[0].action).toBe(action);
  const rows = await prisma.moduleDelivery.findMany({
    where: { schoolId, eventId: sources[0].id },
    select: { id: true, recipientMembershipId: true },
  });
  expect(rows.map((row) => row.recipientMembershipId).sort()).toEqual(
    [...recipients].sort(),
  );
  return rows;
}

export async function expectPrivateNotification(
  schoolId: string,
  id: string,
  href: string,
) {
  const item = (await readModuleInbox(schoolId)).items.find(
    (row) => row.id === id,
  );
  expect(item).toEqual({
    id,
    href: `/schools/${schoolId}/${href}`,
    text: "A school workflow update is available",
    read: false,
    createdAt: expect.anything(),
  });
}
