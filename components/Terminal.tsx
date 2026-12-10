/** A shell block quoted from a README, with comments dimmed. The text is shown exactly as written. */
export default function Terminal({ text, label }: { text: string; label: string }) {
  return (
    <pre className="term" tabIndex={0} aria-label={label}>
      <code>
        {text.split("\n").map((line, i) => {
          const c = line.search(/(^|\s)#(?!!)/);
          const cmd = c < 0 ? line : line.slice(0, c);
          const comment = c < 0 ? "" : line.slice(c);
          return (
            <span key={i} className="term__line">
              {cmd}
              {comment && <span className="term__c">{comment}</span>}
              {"\n"}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
