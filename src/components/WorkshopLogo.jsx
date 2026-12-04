// The workshop's logo, or its first letter when there is none.
export default function WorkshopLogo({ url, name }) {
  return url ? (
    <img className="logo" src={url} alt="" />
  ) : (
    <span className="logo placeholder" aria-hidden="true">
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );
}
