import { Link } from "react-router-dom";
import useBreadcrumbs from "../hooks/useBreadcrumbs";

function Breadcrumb() {
  const breadcrumbs = useBreadcrumbs();

  return (
    <div className="px-3 sm:px-6 pt-4 text-sm flex flex-wrap items-center gap-2 min-w-0">
      {breadcrumbs.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {index !== 0 && <span className="text-[#C9D6CD]">&gt;</span>}

          {item.path ? (
            <Link
              to={item.path}
              className="text-[#1F4B43] hover:underline font-medium"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-[#1A2421]/60">{item.label}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default Breadcrumb;
