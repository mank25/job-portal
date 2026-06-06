import React from "react";
import { Link } from "react-router-dom";

const Breadcrumb = ({ items, noContainer = false }) => {
  const content = (
    <nav className="app-breadcrumb">
      <ol className="breadcrumb-list">
        {items.map((item, index) => (
          <li key={index} className="breadcrumb-item">
            {item.link ? (
              <Link to={item.link} className="breadcrumb-link">
                {item.label}
              </Link>
            ) : (
              <span className="breadcrumb-text">{item.label}</span>
            )}
            {index < items.length - 1 && (
              <span className="breadcrumb-sep">{">"}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );

  if (noContainer) return content;

  // default container matches the design you provided
  return (
    <div className="px-4 md:px-0 mt-10">
      <div className="mx-4 md:mx-20">{content}</div>
    </div>
  );
};

export default Breadcrumb;
