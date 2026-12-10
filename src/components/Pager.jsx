// "23 jobs · page 1 of 2" with Previous and Next. "noun" is for example "job".
export default function Pager({ data, noun, onPage }) {
  return (
    <div className="pager">
      <span className="muted small">
        {data.total} {data.total === 1 ? noun : `${noun}s`}
        {data.pages > 1 && ` · page ${data.page} of ${data.pages}`}
      </span>
      {data.pages > 1 && (
        <div className="row-actions">
          <button type="button" className="link-button" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
            Previous
          </button>
          <button
            type="button"
            className="link-button"
            disabled={data.page >= data.pages}
            onClick={() => onPage(data.page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
