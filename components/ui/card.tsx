interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export default function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`
        bg-surface
        border 
        border-divider
        rounded-xl
        shadow-sm 
        p-4
        ${className}
      `}
    >
      {children}
    </div>
  );
}
