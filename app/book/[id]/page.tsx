import { Suspense } from "react";
import BookDetail from "./BookDetail";
import SearchBar from "../../components/SearchBar";
import { BookDetailSkeleton } from "../../components/SkeletonLoading";

type Props = {
  params: Promise<{ id: string }>;
};

async function BookContent({ params }: Props) {
  const { id } = await params;
  return <BookDetail id={id} />;
}

export default function BookPage(props: Props) {
  return (
    <>
      <SearchBar />
      <Suspense fallback={<BookDetailSkeleton />}>
        <BookContent {...props} />
      </Suspense>
    </>
  );
}