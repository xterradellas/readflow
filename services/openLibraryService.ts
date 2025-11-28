
import { BookSearchResult } from './googleBooksService';

export const searchOpenLibrary = async (query: string): Promise<BookSearchResult[]> => {
  try {
    // Open Library Search API
    const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20`);

    if (!response.ok) {
      console.warn('Open Library API failed');
      return [];
    }

    const data = await response.json();

    if (!data.docs) {
      return [];
    }

    return data.docs.map((doc: any) => {
      // Map Cover
      const coverUrl = doc.cover_i 
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` 
        : '';

      // Map ISBN (take the first one)
      const isbn = doc.isbn && doc.isbn.length > 0 ? doc.isbn[0] : '';

      return {
        id: doc.key ? doc.key.replace('/works/', '') : Math.random().toString(36), // Open Library Key
        title: doc.title || 'Unknown Title',
        author: doc.author_name ? doc.author_name.join(', ') : 'Unknown Author',
        coverUrl: coverUrl,
        description: '', // Open Library search doesn't return descriptions by default
        totalPages: doc.number_of_pages_median || 0,
        publicationYear: doc.first_publish_year || 0,
        publisher: doc.publisher ? doc.publisher[0] : '',
        isbn: isbn,
        language: doc.language ? doc.language[0] : 'en',
        source: 'OpenLibrary'
      };
    });
  } catch (error) {
    console.error("Error searching Open Library:", error);
    return [];
  }
};
