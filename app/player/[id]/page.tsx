import { Suspense } from "react";
import PlayerClient from "./PlayerClient";

type Props = {
  params: Promise<{ id: string }>;
};

async function PlayerContent({ params }: Props) {
  const { id } = await params;
  return <PlayerClient id={id} />;
}

export default function PlayerPage(props: Props) {
  return (
    <Suspense fallback={<p style={{ padding: 40 }}>Loading...</p>}>
      <PlayerContent {...props} />
    </Suspense>
  );
}