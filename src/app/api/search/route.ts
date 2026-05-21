import {
  MOCK_COURSES,
  MOCK_COHORTS,
  MOCK_LESSONS,
  MOCK_LEARNERS,
  MOCK_SIGNALS,
  MOCK_REPORTS,
} from '@/lib/data';
import { NextRequest } from 'next/server';
import {
  ICohort,
  ICourse,
  ILearner,
  ILesson,
  IReport,
  ISignal,
} from '@/lib/types';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const SEARCHABLE_ENTITIES = {
  courses: MOCK_COURSES,
  cohorts: MOCK_COHORTS,
  lessons: MOCK_LESSONS,
  learners: MOCK_LEARNERS,
  signals: MOCK_SIGNALS,
  reports: MOCK_REPORTS,
};

type SearchableItem =
  | ICourse
  | ICohort
  | ILesson
  | ILearner
  | ISignal
  | IReport;

function getItemName(item: SearchableItem): string {
  if ('name' in item) return item.name;
  if ('title' in item) return item.title;
  if ('message' in item) return item.message;
  if ('email' in item) return item.email;
  return '';
}

export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('q');
  const type = searchParams.get('type'); // Optional: 'courses', 'learners', etc.

  let results: SearchableItem[] = [];
  const MAX_RESULTS = 20;

  if (!query) {
    // If query is empty, return first 5 items from learners
    results = MOCK_LEARNERS.slice(0, 5) as SearchableItem[];
  } else {
    const lowerCaseQuery = query.toLowerCase();

    const entitiesToSearch = type
      ? { [type]: SEARCHABLE_ENTITIES[type as keyof typeof SEARCHABLE_ENTITIES] }
      : SEARCHABLE_ENTITIES;

    for (const key in entitiesToSearch) {
      if (Object.prototype.hasOwnProperty.call(entitiesToSearch, key)) {
        const entityArray =
          entitiesToSearch[key as keyof typeof entitiesToSearch];
        const filteredItems = entityArray.filter((item) =>
          getItemName(item).toLowerCase().includes(lowerCaseQuery),
        );
        results.push(...filteredItems);
        if (results.length >= MAX_RESULTS) break; // Limit overall results
      }
    }
  }

  // Ensure results don't exceed MAX_RESULTS
  const finalResults = results.slice(0, MAX_RESULTS);

  return new Response(
    JSON.stringify({
      ok: true,
      data: {
        results: finalResults,
        total: finalResults.length,
        query: query || '',
      },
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