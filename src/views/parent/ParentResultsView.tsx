import React, { useState } from 'react'; // [CHANGED] added useState
import { Award, Download, TrendingUp, Star, FileText } from 'lucide-react';
import { useAppSelector } from '../../store';
import { useSelectedChild } from '../../hooks/useSelectedChild'; // [ADDED]
import { examApi } from '../../api/services'; // [ADDED]
import { errorMessage } from '../../api/client'; // [ADDED]
import { Badge } from '../../components/common/Badge';

export const ParentResultsView: React.FC = () => {
  const { results } = useAppSelector((state) => state.exams);

  // [CHANGED] GET /parent/children/{id}/results only returns this child's results. The old filter ('stu-1')
  // never matched the id the API returns, so the page was always empty.
  const childResults = results;
  const child = useSelectedChild(); // [ADDED]
  const [downloading, setDownloading] = useState(false); // [ADDED]

  // [ADDED] GET /parent/children/{id}/report-card (PDF)
  const handleDownload = async () => {
    if (!child) return;
    setDownloading(true);
    try {
      await examApi.downloadChildReportCard(child.numericId, child.name);
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Child Performance & Term Examination Results
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Academic progress, class rankings, and teacher assessments for {child?.name ?? 'your child'}
          </p>
        </div>

        <button
          onClick={handleDownload} // [CHANGED] was an alert
          disabled={!child || downloading || childResults.length === 0}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-purple-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Preparing PDF…' : 'Download Report Card'}
        </button>
      </div>

      <div className="space-y-4">
        {/* [ADDED] */}
        {childResults.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            No results have been published for {child?.name ?? 'your child'} yet.
          </div>
        )}
        {childResults.map((res) => (
          <div
            key={res.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-md">
                    {res.subject}
                  </span>
                  <span className="text-xs text-slate-400">Date: {res.date}</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mt-2">
                  {res.examTitle}
                </h3>

                {res.feedback && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 p-3 rounded-xl mt-3 leading-relaxed">
                    <strong>Teacher Feedback:</strong> "{res.feedback}"
                  </p>
                )}
              </div>

              <div className="flex items-center sm:flex-col sm:items-end gap-2 shrink-0">
                <div className="text-right">
                  <span className="text-2xl font-black text-slate-900 leading-none">
                    {res.marksObtained}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    /{res.totalMarks}
                  </span>
                </div>

                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold text-sm">
                  Grade {res.grade} ({res.percentage}%)
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>Section Ranking: #{res.rank}</span>
              {/* [CHANGED] was always "Passed with Distinction" */}
              <span className={`font-semibold ${res.percentage >= 40 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {res.percentage >= 75 ? 'Passed with Distinction' : res.percentage >= 40 ? 'Passed' : 'Needs Improvement'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
