import { Download, ExternalLink, FileText } from 'lucide-react';
import { getSafeHref } from '../../core/utils/security';
import { SectionCard } from '../ui/Primitives';

export const RESUME_DRIVE_VIEW_URL =
  'https://drive.google.com/file/d/1ap6kQhug8IfD57ZGls3R6TZpB_btqxMF/view?usp=sharing';
export const RESUME_DRIVE_PREVIEW_URL =
  'https://drive.google.com/file/d/1ap6kQhug8IfD57ZGls3R6TZpB_btqxMF/preview';
export const RESUME_DRIVE_DOWNLOAD_URL =
  'https://drive.google.com/uc?export=download&id=1ap6kQhug8IfD57ZGls3R6TZpB_btqxMF';

const SKILLS = [
  { group: 'Programming Languages', items: 'Python, C++, SQL' },
  {
    group: 'ML / Deep Learning',
    items: 'Scikit-learn, TensorFlow, PyTorch, NumPy, Pandas, Matplotlib, Seaborn, BeautifulSoup4',
  },
  {
    group: 'NLP / GenAI',
    items: 'Transformers, BERT, RoBERTa, TF-IDF, Hugging Face, Large Language Models',
  },
  { group: 'Backend / APIs', items: 'FastAPI' },
  { group: 'Databases', items: 'MySQL, PostgreSQL' },
  { group: 'Tools', items: 'Git, GitHub, VS Code, Jupyter Notebook, Google Colab, Anaconda' },
];

export function ResumeSection() {
  return (
    <section id="resume" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <FileText className="h-4 w-4 text-[#22c55e]" />
            Resume
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            Ujjawal Patel — Machine Learning Engineer • B.Tech CSE (AI & ML), GGITS Jabalpur
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto md:flex-wrap md:items-center md:gap-2.5">
          <a
            href={getSafeHref(RESUME_DRIVE_VIEW_URL)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-[#181818] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white md:py-1.5"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Open in Drive</span>
          </a>
          <a
            href={getSafeHref(RESUME_DRIVE_DOWNLOAD_URL)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#22c55e]/35 bg-[#22c55e]/12 px-3 py-2 text-xs font-medium text-[#22c55e] transition-colors hover:bg-[#22c55e]/20 md:py-1.5"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Download PDF</span>
          </a>
        </div>
      </div>

      {/* Live Google Drive PDF Preview */}
      <div className="dashboard-card overflow-hidden p-1.5 md:p-2">
        <iframe
          src={RESUME_DRIVE_PREVIEW_URL}
          title="Ujjawal Patel Resume PDF"
          className="h-[420px] w-full rounded-lg border border-white/8 bg-[#121212] md:h-[640px]"
          allow="autoplay"
        />
      </div>

      {/* Quick Dark-Mode Resume Overview (exact content from uploaded PDF) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            Education & Experience
          </h4>
          <div className="space-y-2.5 text-xs">
            <div className="rounded-lg bg-[#161616] p-3">
              <p className="font-semibold text-zinc-100">
                Gyan Ganga Institute of Technology & Science
              </p>
              <p className="text-zinc-400">
                B.Tech in CSE (AI & ML) • Expected 2028 • CGPA: 8.33 / 10.0
              </p>
            </div>
            <div className="rounded-lg bg-[#161616] p-3">
              <p className="font-semibold text-zinc-100">
                AI & Data Analytics Virtual Intern — Cisco Networking Academy
              </p>
              <p className="text-zinc-400">2024 – 2026 • Virtual</p>
            </div>
            <div className="rounded-lg bg-[#161616] p-3">
              <p className="font-semibold text-zinc-100">
                Organizing Team Member — NASA Space Apps Challenge 2024
              </p>
              <p className="text-zinc-400">Nov 2024 – Dec 2024</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="space-y-3">
          <h4 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            Skills & Achievements
          </h4>
          <div className="space-y-2 text-xs">
            {SKILLS.map((row) => (
              <div key={row.group} className="rounded-lg bg-[#161616] px-3 py-2">
                <span className="font-semibold text-zinc-200">{row.group}: </span>
                <span className="text-zinc-400">{row.items}</span>
              </div>
            ))}
            <div className="rounded-lg border border-[#22c55e]/20 bg-[#161616] px-3 py-2">
              <span className="font-semibold text-[#22c55e]">NPTEL (IISc Bangalore): </span>
              <span className="text-zinc-300">
                Fundamentals of Generative AI & LLMs — 81%, Elite + Silver
              </span>
            </div>
          </div>
        </SectionCard>
      </div>
    </section>
  );
}
