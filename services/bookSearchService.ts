
import { searchGoogleBooks, BookSearchResult } from './googleBooksService';
import { searchOpenLibrary } from './openLibraryService';

/**
 * Aggregator Service for Book Search
 * 
 * Strategy:
 * 1. Attempt to fetch from Google Books API.
 * 2. Validate the quality of results (check if we found books and if they have covers).
 * 3. If Google fails or returns poor metadata (e.g. no covers), fallback to Open Library.
 * 4. Normalize and return the best available data.
 */
export const searchBooks = async (query: string): Promise<BookSearchResult[]> => {
  if (!query.trim()) return [];

  // 1. Try Google Books first
  const googleResults = await searchGoogleBooks(query);

  // 2. Assess Quality
  // If we have 0 results, definitely try Open Library.
  // If we have results, but the top result is missing a cover, we consider it "incomplete metadata" and try OL.
  const hasResults = googleResults.length > 0;
  const hasGoodMetadata = hasResults && googleResults[0].coverUrl !== '';

  if (hasResults && hasGoodMetadata) {
    return googleResults;
  }

  // 3. Fallback to Open Library
  console.log(`Google Books returned ${googleResults.length} results with ${hasGoodMetadata ? 'good' : 'poor'} metadata. Trying Open Library...`);
  
  const openLibraryResults = await searchOpenLibrary(query);

  // 4. Return Strategy
  if (openLibraryResults.length > 0) {
    // If Google was empty, just return OL
    if (!hasResults) return openLibraryResults;

    // If Google had results but poor metadata, we can try to merge or just prioritize OL if OL has covers
    const olHasCovers = openLibraryResults[0].coverUrl !== '';
    
    if (olHasCovers) {
      return openLibraryResults;
    }
  }

  // If OL failed or was also poor, return whatever Google found (if anything)
  return googleResults.length > 0 ? googleResults : openLibraryResults;
};

export type { BookSearchResult };
