export type Book = {
  id: string;
  author: string;
  title: string;
  subTitle: string;
  imageLink: string;
  audioLink: string;
  totalRating: number;
  averageRating: number;
  keyIdeas: string[] | number;
  type: string;
  status: "selected" | "recommended" | "suggested";
  subscriptionRequired: boolean;
  summary: string;
  tags: string[];
  bookDescription: string;
  authorDescription: string;
};

const BASE = "https://us-central1-summaristt.cloudfunctions.net/getBooks";

export async function fetchSelectedBook(): Promise<Book> {
  const res = await fetch(`${BASE}?status=selected`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
}

export async function fetchBookList(
  status: "recommended" | "suggested"
): Promise<Book[]> {
  const res = await fetch(`${BASE}?status=${status}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function fetchBook(id: string): Promise<Book> {
  try {
    const res = await fetch(
      `https://us-central1-summaristt.cloudfunctions.net/getBook?id=${encodeURIComponent(id)}`
    );
    if (res.ok) {
      const data = await res.json();
      const book = Array.isArray(data) ? data[0] : data;
      if (book?.id) return book;
    }
  } catch {
    // fall through to the list endpoints
  }

  const selected = await fetchSelectedBook();
  if (String(selected.id) === String(id)) return selected;

  for (const status of ["recommended", "suggested"] as const) {
    const list = await fetchBookList(status);
    const found = list.find((b) => String(b.id) === String(id));
    if (found) return found;
  }

  throw new Error("Book not found");
}