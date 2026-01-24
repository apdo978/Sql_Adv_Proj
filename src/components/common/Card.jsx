const Card = ({
  children,
  title,
  subtitle,
  footer,
  headerAction,
  variant = 'default',
  padding = 'md',
  className = '',
  onClick,
  hoverable = false,
}) => {
  const variants = {
    default: 'bg-white border border-gray-200',
    elevated: 'bg-white shadow-lg',
    outlined: 'bg-transparent border-2 border-gray-300',
    filled: 'bg-gray-50 border border-gray-100',
  };

  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-7',
  };

  const hoverStyles = hoverable
    ? 'cursor-pointer hover:shadow-md hover:border-blue-300 transition-all duration-200'
    : '';

  return (
    <div
      className={`rounded-xl ${variants[variant]} ${hoverStyles} ${className}`}
      onClick={onClick}
    >
      {(title || subtitle || headerAction) && (
        <div
          className="flex items-center justify-between border-b border-gray-100 px-5 py-4"
        >
          <div>
            {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
            {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}

      <div className={paddings[padding]}>{children}</div>

      {footer && (
        <div
          className={`border-t border-gray-100 ${
            padding !== 'none' ? 'px-5 py-4' : ''
          }`}
        >
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
