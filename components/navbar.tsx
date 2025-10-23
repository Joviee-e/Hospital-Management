"use client";

import { useEffect, useState, useRef } from "react";
import { Search } from "lucide-react";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any>({});
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle outside clicks (to close dropdown)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle search with debounce
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (query.trim().length > 1) {
        const res = await fetch(`http://localhost:5000/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
        setShowResults(true);
      } else {
        setShowResults(false);
      }
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <div className="relative w-full max-w-xl mx-auto" ref={containerRef}>
      <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2">
        <Search className="w-5 h-5 text-gray-400 mr-2" />
        <input
          type="text"
          placeholder="Search patients, doctors, or records..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-transparent outline-none text-sm"
        />
      </div>

      {/* Dropdown Results */}
      {showResults && (
        <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
          {results.patients?.length === 0 &&
          results.doctors?.length === 0 &&
          results.appointments?.length === 0 ? (
            <p className="p-4 text-sm text-gray-500 text-center">No results found</p>
          ) : (
            <div className="text-sm divide-y divide-gray-100">
              {/* Patients */}
              {results.patients?.length > 0 && (
                <div className="p-2">
                  <h3 className="text-xs uppercase font-semibold text-gray-500 mb-1">Patients</h3>
                  {results.patients.map((p: any) => (
                    <div
                      key={`p-${p.id}`}
                      className="p-2 hover:bg-gray-100 rounded cursor-pointer"
                    >
                      🧍 {p.name} <span className="text-xs text-gray-500">({p.department})</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Doctors */}
              {results.doctors?.length > 0 && (
                <div className="p-2">
                  <h3 className="text-xs uppercase font-semibold text-gray-500 mb-1">Doctors</h3>
                  {results.doctors.map((d: any) => (
                    <div
                      key={`d-${d.id}`}
                      className="p-2 hover:bg-gray-100 rounded cursor-pointer"
                    >
                      👨‍⚕️ {d.name} <span className="text-xs text-gray-500">({d.specialty})</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Appointments */}
              {results.appointments?.length > 0 && (
                <div className="p-2">
                  <h3 className="text-xs uppercase font-semibold text-gray-500 mb-1">Appointments</h3>
                  {results.appointments.map((a: any) => (
                    <div
                      key={`a-${a.id}`}
                      className="p-2 hover:bg-gray-100 rounded cursor-pointer"
                    >
                      📅 {a.patientName} → {a.doctorName}{" "}
                      <span className="text-xs text-gray-500">({a.date})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
