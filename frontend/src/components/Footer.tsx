import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-mood-2 text-[#F7F8FC]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 font-extrabold text-lg">
            <Compass className="h-5 w-5 text-[#FF5A36]" />
            <span>
              Stream<span className="text-[#FF5A36]">Smart</span>
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            One-stop personalized career &amp; education advisor for Indian Class 10th and 12th
            students. Powered by Spring Boot, Random Forest ML, and Marg AI.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            <li><Link to="/quiz" className="hover:text-[#FF5A36]">Aptitude Quiz</Link></li>
            <li><Link to="/degrees" className="hover:text-[#FF5A36]">Degree Programs</Link></li>
            <li><Link to="/colleges" className="hover:text-[#FF5A36]">Govt Colleges</Link></li>
            <li><Link to="/roadmap" className="hover:text-[#FF5A36]">Career Roadmaps</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Resources</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            <li><Link to="/exams" className="hover:text-[#FF5A36]">Entrance Exams</Link></li>
            <li><Link to="/scholarships" className="hover:text-[#FF5A36]">Scholarships</Link></li>
            <li><Link to="/login" className="hover:text-[#FF5A36]">Student Portal</Link></li>
            <li><Link to="/register" className="hover:text-[#FF5A36]">Create Account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        StreamSmart — Career &amp; Education Guidance Platform
      </div>
    </footer>
  );
}
