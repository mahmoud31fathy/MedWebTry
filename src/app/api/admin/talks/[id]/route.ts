import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { logActivity } from '@/lib/logger';
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    const talk = await prisma.talk.findUnique({ where: { id } });
    if (!talk) return NextResponse.json({ error: 'Talk not found' }, { status: 404 });

    await prisma.talk.delete({
      where: { id },
    });

    await logActivity(
      "Deleted Talk",
      `${session.name} removed talk: ${talk.title}`,
      session.id,
      session.name || 'Admin'
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE ERROR:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

}
