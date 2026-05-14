import { Test, TestingModule } from '@nestjs/testing';
import { BookService } from './book.service';
import { BookRepository } from './repositories/book.repository';
import { ReadingProgressRepository } from '../readingProgress/repositories/reading-progress.repository';
import { mockRepository } from '../../../test/mock/mock.repository';

describe('BookService', () => {
  let service: BookService;

  const books = [
    {
      id: 'book-1',
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      genre: 'Software Engineering',
      tags: ['architecture', 'backend', 'clean-code'],
    },
    {
      id: 'book-2',
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      genre: 'Software Engineering',
      tags: ['distributed-systems', 'databases', 'architecture'],
    },
    {
      id: 'book-3',
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt',
      genre: 'Software Engineering',
      tags: ['clean-code', 'career', 'best-practices'],
    },
  ];

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookService,
        {
          provide: BookRepository,
          useValue: mockRepository,
        },
        {
          provide: ReadingProgressRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<BookService>(BookService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return empty recommendations when user has no history', async () => {
    (mockRepository as any).getReaderHistory = jest.fn().mockResolvedValueOnce({
      historyCount: 0,
    });
    const result = await service.getRecommendedBooks('reader-1');
    expect(result).toEqual([]);
  });

  it('should return recommendations based on similar books', async () => {
    (mockRepository as any).getReaderHistory = jest.fn().mockResolvedValueOnce({
      historyCount: 2,
    });
    (mockRepository as any).findRecommendedByReaderPreferences = jest
      .fn()
      .mockResolvedValueOnce([books[1]]);

    const result = await service.getRecommendedBooks('reader-1', 3);
    expect(result[0].id).toBe('book-2');
  });
});
