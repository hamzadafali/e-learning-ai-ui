import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Simple in-memory API used during local development.
 * Replace with real backend integration when available.
 */
const courses = [
  {
    id: 1,
    title: 'Introduction to Machine Learning',
    description: 'Understand the basics of machine learning algorithms and workflows.',
    instructor: 'Jane Doe',
    duration: 8,
    level: 'Intermediate',
    category: 'Data Science',
    enrolledStudents: 1200,
    rating: 4.7,
    thumbnailUrl: 'https://source.unsplash.com/random/400x200?machine-learning',
    createdAt: '2024-01-05T10:00:00Z',
    updatedAt: '2024-05-01T10:00:00Z',
  },
  {
    id: 2,
    title: 'Foundations of Prompt Engineering',
    description: 'Learn how to design effective prompts to get the best out of LLMs.',
    instructor: 'John Smith',
    duration: 5,
    level: 'Beginner',
    category: 'Artificial Intelligence',
    enrolledStudents: 850,
    rating: 4.6,
    thumbnailUrl: 'https://source.unsplash.com/random/400x200?prompt-engineering',
    createdAt: '2024-02-12T09:30:00Z',
    updatedAt: '2024-04-18T14:45:00Z',
  },
  {
    id: 3,
    title: 'Full-Stack Development with Angular',
    description: 'Build scalable applications using Angular, Node.js, and modern tooling.',
    instructor: 'Emily Johnson',
    duration: 10,
    level: 'Advanced',
    category: 'Web Development',
    enrolledStudents: 640,
    rating: 4.8,
    thumbnailUrl: 'https://source.unsplash.com/random/400x200?angular',
    createdAt: '2024-03-20T12:15:00Z',
    updatedAt: '2024-05-28T16:20:00Z',
  },
];

app.get('/api/v1/courses', (_req, res) => {
  res.status(200).json(courses);
});

app.get('/api/v1/courses/:id', (req, res) => {
  const courseId = Number(req.params['id']);
  const course = courses.find((item) => item.id === courseId);

  if (!course) {
    res.status(404).json({ message: `Course with id ${courseId} not found.` });
    return;
  }

  res.status(200).json(course);
});

/**
 * Serve static files from /browser
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
