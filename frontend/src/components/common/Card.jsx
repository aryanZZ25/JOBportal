/**
 * Simple bordered surface card.
 */
export default function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`rounded-md border border-gray-200 bg-white ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
