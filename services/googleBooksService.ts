
export interface BookSearchResult {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  description: string;
  totalPages: number;
  publicationYear: number;
  publisher: string;
  isbn: string;
  language: string;
  source: 'GoogleBooks' | 'OpenLibrary';
}

export const searchGoogleBooks = async (query: string): Promise<BookSearchResult[]> => {
  try {
    const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20&printType=books`);
    
    if (!response.ok) {
      // We don't throw here to allow the aggregator to try the next service quietly
      console.warn('Google Books API failed');
      return [];
    }

    const data = await response.json();

    if (!data.items) {
      return [];
    }

    return data.items.map((item: any) => {
      const info = item.volumeInfo;
      
      // Handle ISBN extraction
      const isbn13 = info.industryIdentifiers?.find((id: any) => id.type === 'ISBN_13')?.identifier;
      const isbn10 = info.industryIdentifiers?.find((id: any) => id.type === 'ISBN_10')?.identifier;
      
      // Handle Image URL (fix http mixed content)
      let image = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
      if (image && image.startsWith('http://')) {
        image = image.replace('http://', 'https://');
      }

      return {
        id: item.id, // Use Google's ID
        title: info.title || 'Unknown Title',
        author: info.authors ? info.authors.join(', ') : 'Unknown Author',
        coverUrl: image,
        description: info.description || '',
        totalPages: info.pageCount || 0,
        publicationYear: info.publishedDate ? parseInt(info.publishedDate.substring(0, 4)) : 0,
        publisher: info.publisher || '',
        isbn: isbn13 || isbn10 || '',
        language: info.language || 'en',
        source: 'GoogleBooks'
      };
    });
  } catch (error) {
    console.error("Error searching Google Books:", error);
    return [];
  }
};
