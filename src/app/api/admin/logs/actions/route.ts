import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = await verifyAuth(request);
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const distinctActions = await prisma.activityLog.findMany({
      select: {
        action: true,
      },
      distinct: ['action'],
      orderBy: {
        action: 'asc'
      }
    });

    const actions = distinctActions.map(log => log.action);

    return NextResponse.json(actions);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch log actions' }, { status: 500 });
  }
}
