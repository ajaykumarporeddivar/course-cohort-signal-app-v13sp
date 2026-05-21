import {
  MOCK_COURSES,
  MOCK_COHORTS,
  MOCK_LESSONS,
  MOCK_LEARNERS,
  MOCK_SIGNALS,
  MOCK_REPORTS,
  STATS,
} from '@/lib/data';
import {
  ICohort,
  ICourse,
  ILearner,
  ILesson,
  IReport,
  ISignal,
} from '@/lib/types';
import { NextRequest } from 'next/server';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

type EntityName =
  | 'courses'
  | 'cohorts'
  | 'lessons'
  | 'learners'
  | 'signals'
  | 'reports';

const ALL_DATA: Record<
  EntityName,
  (ICourse | ICohort | ILesson | ILearner | ISignal | IReport)[]
> = {
  courses: MOCK_COURSES,
  cohorts: MOCK_COHORTS,
  lessons: MOCK_LESSONS,
  learners: MOCK_LEARNERS,
  signals: MOCK_SIGNALS,
  reports: MOCK_REPORTS,
};

export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const entity = searchParams.get('entity') as EntityName | null;

  if (entity && ALL_DATA[entity]) {
    const data = ALL_DATA[entity];
    return new Response(
      JSON.stringify({
        ok: true,
        data: { [entity]: data, stats: STATS, total: data.length },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      },
    );
  } else {
    // Return all data if no specific entity is requested, or if entity is invalid
    const allDataWithStats = Object.keys(ALL_DATA).reduce(
      (acc, key) => {
        acc[key as EntityName] = ALL_DATA[key as EntityName];
        return acc;
      },
      {} as Record<
        EntityName,
        (ICourse | ICohort | ILesson | ILearner | ISignal | IReport)[]
      >,
    );

    return new Response(
      JSON.stringify({
        ok: true,
        data: { ...allDataWithStats, stats: STATS },
        total: Object.values(ALL_DATA).reduce((sum, arr) => sum + arr.length, 0),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      },
    );
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  let body;
  try {
    body = await request.json();
  } catch (error) {
    body = null;
  }

  return new Response(
    JSON.stringify({
      ok: true,
      message: 'Demo mode — data not persisted',
      received: body,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    },
  );
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, {
    status: 200,
    headers: CORS_HEADERS,
  });
}