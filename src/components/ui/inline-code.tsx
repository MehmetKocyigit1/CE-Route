/** İçerikteki `ters tırnaklı` parçaları kod olarak gösterir (soru ve şık metinleri için) */
export function InlineCode({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">
            {p}
          </code>
        ) : (
          p
        ),
      )}
    </>
  );
}
