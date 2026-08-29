import { useParams, Link, Navigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { QUIPS } from "../Dashboard/LibAte/constants";

const QuipDetail = () => {
  const { id } = useParams();
  const quip = QUIPS.find(
    (q) => q.id.toLowerCase() === String(id || "").toLowerCase()
  );

  if (!quip) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-[#F8F6F3]">
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            to="/dashboard/lib-ate"
            className="flex items-center gap-2 text-[#A72939] text-sm font-medium hover:underline"
          >
            <FaArrowLeft /> Back to Lib-Ate
          </Link>
          <span className="text-xl font-bold text-[#A72939] font-[YoungSerif]">
            PLAID LIBS
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0 shadow-md">
              <img
                src={quip.logo}
                alt={quip.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <span className="text-2xl">{quip.emoji}</span>
                <h1 className="text-3xl md:text-4xl font-[YoungSerif] text-[#A72939]">
                  {quip.name}
                </h1>
              </div>
              <p className="text-lg text-gray-600 italic mb-6">{quip.epithet}</p>
              <Link
                to="/dashboard/lib-ate"
                className="inline-block px-5 py-2 rounded-full bg-[#A72939] text-white text-[13px] font-medium hover:bg-[#8d1f2d] transition"
              >
                Choose {quip.name}
              </Link>
            </div>
          </div>

          <section className="mt-10">
            <h2 className="text-sm uppercase tracking-wider text-gray-500 mb-2 font-semibold">
              Voice
            </h2>
            <p className="text-[15px] text-gray-800 leading-relaxed">{quip.voice}</p>
          </section>

          <section className="mt-8">
            <h2 className="text-sm uppercase tracking-wider text-gray-500 mb-3 font-semibold">
              Sample Lines
            </h2>
            <ul className="space-y-3">
              {quip.samples.map((s, i) => (
                <li
                  key={i}
                  className="bg-[#F3EFE6] rounded-xl px-4 py-3 text-[14.5px] text-gray-800 italic"
                >
                  "{s}"
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10 pt-6 border-t border-gray-100">
            <h2 className="text-sm uppercase tracking-wider text-gray-500 mb-3 font-semibold">
              Meet the rest of the Crew
            </h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {QUIPS.filter((q) => q.id !== quip.id).map((q) => (
                <Link
                  key={q.id}
                  to={`/quip/${q.id}`}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className="w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden bg-gray-50 group-hover:ring-2 group-hover:ring-[#A72939]/60 transition">
                    <img
                      src={q.logo}
                      alt={q.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[12px] font-medium text-gray-700">
                    {q.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default QuipDetail;
