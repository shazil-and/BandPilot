import React, { useState } from "react";
import {
  BookOpen,
  FileText,
  Globe,
  Bookmark,
  ArrowUpRight,
  Download,
} from "lucide-react";
import { skills } from "./content.js";
import { resources } from "./resources.js";
export function StudyLibrary({ d, save, savedOnly }) {
  const [query, search] = useState(""),
    [skill, choose] = useState(""),
    [type, filter] = useState(savedOnly ? "Saved" : "");
  const saved = d.savedResources || [];
  const rows = resources.filter(
    ([name, source, format, tags, tip, url, pdf]) =>
      (!type ||
        (type === "Saved"
          ? saved.includes(url)
          : type === format || (type === "PDF" && pdf))) &&
      (!skill || tags.includes(skill)) &&
      [name, source, ...tags, tip]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="shelf">
      <h1>Study library</h1>
      <p>
        Free IELTS materials and open textbooks. Links open at the publisher.
        Use your PDF viewer to save a copy.{" "}
        <a href="/ielts">Browse all 96 lessons</a>
      </p>
      <div className="shelfFilters">
        <input
          type="search"
          aria-label="Search resources"
          placeholder="Search titles or publishers"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Skill"
          value={skill}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">All skills</option>
          {skills.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Format"
          value={type}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All resources</option>
          <option value="Book">Open books</option>
          <option value="PDF">PDFs</option>
          <option value="Web">Web</option>
          <option>Saved</option>
        </select>
      </div>
      <div className="shelfGrid">
        {rows.map(([name, source, format, tags, tip, url, pdf]) => {
          const Icon = { Book: BookOpen, PDF: FileText, Web: Globe }[format],
            marked = saved.includes(url);
          return (
            <article className="card pad" key={url}>
              <div className="row">
                <span className={"format " + format}>
                  <Icon />
                  {format}
                </span>
                <button
                  aria-label={"Bookmark " + name}
                  aria-pressed={marked}
                  onClick={() =>
                    save({
                      savedResources: marked
                        ? saved.filter((x) => x !== url)
                        : [...saved, url],
                    })
                  }
                >
                  <Bookmark fill={marked ? "currentColor" : "none"} />
                </button>
              </div>
              <small>
                {source} · {tags.length === 4 ? "All skills" : tags.join(" & ")}
              </small>
              <h3>{name}</h3>
              <p>{tip}</p>
              <div className="wrap">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {format === "PDF" ? "Open PDF" : "Read online"}
                  <ArrowUpRight />
                </a>
                {pdf && (
                  <a
                    href={url + "open/download?type=pdf"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download PDF
                    <Download />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {!rows.length && (
        <p>
          {type === "Saved" && !saved.length
            ? "Bookmark a resource to find it here."
            : "No matches. Try another skill or format."}
        </p>
      )}
    </div>
  );
}
