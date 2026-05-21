import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = await verifyAuth(request);
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(request.url);
    const sort = url.searchParams.get('sort') === 'asc' ? 'asc' : 'desc';
    const dateParam = url.searchParams.get('date');

    const whereClause: any = {};

    if (dateParam) {
      if (dateParam.includes('T')) {
        // Includes time -> filter by that specific hour
        const startDate = new Date(dateParam);
        startDate.setMinutes(0, 0, 0); // Start of hour

        const endDate = new Date(startDate);
        endDate.setMinutes(59, 59, 999); // End of hour

        whereClause.createdAt = {
          gte: startDate,
          lte: endDate
        };
      } else {
        // Date only -> filter by the specified day
        const startDate = new Date(dateParam);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(dateParam);
        endDate.setHours(23, 59, 59, 999);

        whereClause.createdAt = {
          gte: startDate,
          lte: endDate
        };
      }
    }

    const attendees = await prisma.attendee.findMany({
      where: whereClause,
      orderBy: { createdAt: sort }
    });

    return NextResponse.json(attendees);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch registrations' }, { status: 500 });
  }
}
